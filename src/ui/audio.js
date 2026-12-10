const frequencies = [55, 67, 48, 41, 73, 39, 62, 31];

/** Opt-in procedural room tone. Nothing is created or resumed until the visitor enables sound. */
export function createAudioEngine(onToggle = () => {}) {
  let context, master, oscillators = [], roomGain, noiseGain, filter, enabled = false, currentRoom = 0;
  function build() {
    if (context) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    context = new Context(); master = context.createGain(); master.gain.value = 0; master.connect(context.destination);
    roomGain = context.createGain(); roomGain.gain.value = .7; roomGain.connect(master);
    const stereo = context.createStereoPanner ? context.createStereoPanner() : null;
    const bus = stereo || context.createGain(); if (stereo) stereo.pan.value = -.08; bus.connect(roomGain);
    [1, 1.5, 2.013].forEach((ratio, i) => {
      const osc = context.createOscillator(), gain = context.createGain(), low = context.createBiquadFilter();
      osc.type = ['sine', 'triangle', 'sawtooth'][i]; osc.frequency.value = frequencies[currentRoom] * ratio;
      low.type = 'lowpass'; low.frequency.value = i === 2 ? 175 : 410;
      gain.gain.value = [.12, .048, .009][i]; osc.connect(low).connect(gain).connect(bus); osc.start(); oscillators.push(osc);
    });
    // Soft filtered noise supplies the ocean, paper, mechanism and air-like texture without audio files.
    const length = context.sampleRate * 3, buffer = context.createBuffer(1, length, context.sampleRate), data = buffer.getChannelData(0);
    let last = 0; for (let i = 0; i < length; i++) { last = last * .97 + (Math.random() * 2 - 1) * .03; data[i] = last * 7; }
    const source = context.createBufferSource(); source.buffer = buffer; source.loop = true;
    filter = context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 260;
    noiseGain = context.createGain(); noiseGain.gain.value = .05; source.connect(filter).connect(noiseGain).connect(roomGain); source.start();
  }
  function setRoom(index) {
    currentRoom = index;
    if (!context || !enabled) return;
    const base = frequencies[index];
    oscillators.forEach((o, i) => o.frequency.setTargetAtTime(base * [1, 1.5, 2.013][i], context.currentTime, 1.1 + i * .2));
    const filters = [180, 820, 340, 210, 1250, 520, 670, 110];
    filter.frequency.setTargetAtTime(filters[index], context.currentTime, 1.4);
    noiseGain.gain.setTargetAtTime([.018,.11,.028,.035,.095,.026,.02,.012][index],context.currentTime,1.2);
  }
  async function toggle(force = !enabled) {
    enabled = !!force;
    if (enabled) {
      build();
      if (context) { await context.resume(); master.gain.setTargetAtTime(.46, context.currentTime, .8); setRoom(currentRoom); }
    } else if (context) master.gain.setTargetAtTime(0, context.currentTime, .3);
    onToggle(enabled);
    return enabled;
  }
  function dispose() { if (context) { context.close(); context = null; } oscillators = []; }
  return { toggle, setRoom, dispose, get enabled() { return enabled; } };
}
