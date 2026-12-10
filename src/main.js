import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import './styles.css';
import { exhibitions } from './data/exhibitions.js';
import { createWorld } from './core/scene.js';
import { cameraPose } from './core/camera.js';
import { ArtifactInteractor } from './core/interaction.js';
import { createArchitecture, updateArchitecture } from './museum/architecture.js';
import { createArtifact, animateArtifact, activateArtifact, resetArtifactState } from './museum/artifacts.js';
import { createMirrorWorld } from './museum/mirror-world.js';
import { animateEntrance, updateTransitions } from './museum/transitions.js';
import { createAudioEngine } from './ui/audio.js';
import { renderRoomCopy, buildExhibitionNavigation } from './ui/exhibition.js';

gsap.registerPlugin(ScrollTrigger);
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const duration = seconds => reducedMotion ? Math.min(.14, seconds) : seconds;
const canvas = $('#world');
const { scene, camera, renderer, ambient, key, dust, resize: resizeWorld, dispose: disposeWorld, webglUnavailable } = createWorld(canvas);
const architecture = createArchitecture(scene);
const artifacts = exhibitions.map((_, index) => {
  const artifact = createArtifact(index); artifact.position.set(index * 24 + 2.3, 0, -.15); scene.add(artifact); return artifact;
});
const mirrorWorld = createMirrorWorld();
const mirrorScreen = artifacts[6].userData.mirrorScreen;
mirrorScreen.material.map = mirrorWorld.target.texture; mirrorScreen.material.color.set(0xffffff); mirrorScreen.material.needsUpdate = true;

// The entrance gives a glimpse of the first object; later rooms are revealed as the visitor approaches.
const rooms = $('#rooms');
for (let i = 0; i < exhibitions.length; i++) {
  const section = document.createElement('section'); section.setAttribute('aria-label', `Exhibition ${i + 1}: ${exhibitions[i].title}`); rooms.append(section);
}
const markers = $('#progressMarkers'), mapList = $('#mapList');
let entered = false, progress = 0, activeIndex = 0, selected = false, selectedArtifact = null;
let cameraTarget = new THREE.Vector3(0, 2.35, 0), elapsed = 0, visibleRoom = 0;
const lenis = new Lenis({ duration: reducedMotion ? .6 : 1.35, smoothWheel: true, syncTouch: false, autoRaf: false });
lenis.stop(); lenis.on('scroll', () => ScrollTrigger.update());
gsap.ticker.add(time => lenis.raf(time * 1000)); gsap.ticker.lagSmoothing(0);

const audio = createAudioEngine(on => {
  $('#soundToggle').innerHTML = `<span class="sound-bars">▮ ▮ ▮</span><span>SOUND ${on ? 'ON' : 'OFF'}</span>`;
  $('#soundChoice').dataset.on = String(on); $('#soundChoice').textContent = on ? 'ON' : 'OFF';
});
function closeMap() {
  $('#mapOverlay').classList.remove('open'); $('#mapOverlay').setAttribute('aria-hidden', 'true');
  if (entered) lenis.start();
}
function scrollToPosition(target, seconds = 2.1) {
  // Native smooth scroll is used for explicit jumps; Lenis still owns wheel/touch inertia.
  // This keeps map/rail navigation reliable across browsers and synchronizes ScrollTrigger naturally.
  window.scrollTo({ top:target, behavior:reducedMotion ? 'instant' : 'smooth' });
}
function goToRoom(index) {
  if (!entered) enterMuseum();
  const room = THREE.MathUtils.clamp(index, 0, 7);
  scrollToPosition(Math.min(room * innerHeight, rooms.offsetHeight - innerHeight));
  closeInfo();
}
buildExhibitionNavigation(exhibitions, markers, mapList, { goToRoom, closeMap });
renderRoomCopy(0, exhibitions, $);

let scrollTrigger = ScrollTrigger.create({
  trigger: rooms, start: 'top top', end: 'bottom bottom',
  onUpdate: self => { if (entered) setProgress(self.progress * 7); },
  onRefresh: self => { if (entered) setProgress(self.progress * 7); }
});
function setProgress(value) {
  progress = THREE.MathUtils.clamp(value, 0, 7);
  const next = Math.min(7, Math.round(progress));
  if (next !== activeIndex) enterRoom(next);
  const ending = progress > 6.76;
  $('#finale').classList.toggle('visible', ending);
  $('#roomCopy').classList.toggle('visible', entered && !selected && !ending);
  $('#exploreHint').style.opacity = entered && !ending ? '1' : '0';
  $('#objectCue').style.opacity = entered && !selected && !ending ? '1' : '0';
}
function enterRoom(index) {
  activeIndex = index; renderRoomCopy(index, exhibitions, $); audio.setRoom(index);
  const root = artifacts[index]; root.visible = true;
  if (index !== visibleRoom || index === 0) {
    root.scale.setScalar(.78); gsap.to(root.scale, { x:1,y:1,z:1,duration:reducedMotion ? .15 : 1.5,ease:'power3.out',overwrite:true });
    gsap.fromTo('#roomCopy', { opacity:0, y:22, filter:'blur(5px)' }, { opacity:1, y:0, filter:'blur(0px)', duration:reducedMotion ? .1 : .9, stagger:.04, ease:'power3.out' });
    visibleRoom = index;
  }
}

const intro = $('#intro'), loading = $('#loading');
const progressBar = $('.loading-rule i');
// Local procedural asset/build progress: model construction + shader compilation, no fictional downloads.
artifacts.forEach((artifact, index) => {
  artifact.traverse(object => { if (object.isMesh) object.geometry.computeBoundingSphere?.(); });
  progressBar.style.width = `${(index + 1) / artifacts.length * 82}%`;
});
if (!webglUnavailable) { try { renderer.compile(scene, camera); } catch (error) { console.warn("Initial shader warm-up skipped:", error); } }
progressBar.style.width = '100%';
setTimeout(() => loading.classList.add('done'), 480);

function enterMuseum() {
  if (entered) return;
  entered = true; document.body.style.overflowY = 'auto'; lenis.start();
  $('#roomCopy').classList.add('visible'); $('#rooms').setAttribute('aria-hidden', 'false');
  $('#objectCue').style.opacity = '1'; animateEntrance(architecture.doors, true, reducedMotion);
  gsap.to(camera.position, { x:2.3,y:3.35,z:11.8,duration:duration(3.1),ease:'power2.inOut',overwrite:true });
  gsap.to(camera, { fov:41,duration:duration(2.6),onUpdate:()=>camera.updateProjectionMatrix() });
  gsap.to(cameraTarget, { x:2.3,y:2.35,z:0,duration:duration(3.1),ease:'power2.inOut',onUpdate:()=>camera.lookAt(cameraTarget) });
  gsap.to(intro, { opacity:0,duration:reducedMotion ? .06 : 1.35,delay:reducedMotion?0:.25,onComplete:()=>intro.classList.remove('active') });
  if ($('#soundChoice').dataset.on === 'true') audio.toggle(true);
  gsap.delayedCall(.3, () => { ScrollTrigger.refresh(); lenis.resize(); });
}
$('#enterButton').addEventListener('click', enterMuseum);
$('#soundChoice').addEventListener('click', () => audio.toggle(!audio.enabled));
$('#soundToggle').addEventListener('click', () => audio.toggle(!audio.enabled));
$('#mapButton').addEventListener('click', () => {
  if (!entered) enterMuseum(); $('#mapOverlay').classList.add('open'); $('#mapOverlay').setAttribute('aria-hidden', 'false'); lenis.stop();
});
$('#closeMap').addEventListener('click', closeMap);$('#mapRestart').addEventListener('click',restart);
$('#restartButton').addEventListener('click', restart);
$('#finalRestart').addEventListener('click', restart);
function restart() {
  closeMap(); closeInfo(); entered = false; selected = false; document.body.style.overflowY = 'hidden'; lenis.stop();
  lenis.scrollTo(0, { immediate:true, force:true }); window.scrollTo({ top:0, behavior:'instant' });
  $('#rooms').setAttribute('aria-hidden', 'true'); $('#finale').classList.remove('visible'); $('#roomCopy').classList.remove('visible'); intro.classList.add('active');
  animateEntrance(architecture.doors, false, reducedMotion);
  gsap.to(camera.position, { x:0,y:3.6,z:18,duration:duration(2.3),ease:'power2.inOut',overwrite:true });
  gsap.to(camera, { fov:41,duration:duration(1.8),onUpdate:()=>camera.updateProjectionMatrix() });
  gsap.to(cameraTarget, { x:0,y:3.1,z:0,duration:duration(2.3),ease:'power2.inOut',onUpdate:()=>camera.lookAt(cameraTarget) });
  artifacts.forEach(resetArtifactState); progress = 0; activeIndex = 0; visibleRoom = 0; renderRoomCopy(0, exhibitions, $); audio.setRoom(0);
  if (mirrorWorld.setReveal) mirrorWorld.setReveal(false);
}

function openInfo() {
  if (!entered || selected) return;
  selected = true; selectedArtifact = artifacts[activeIndex]; camera.up.set(0,1,0);
  const item = exhibitions[activeIndex], x = activeIndex * 24 + 2.3;
  $('#infoNumber').textContent = `OBJECT Nº 0${activeIndex + 1}`; $('#infoTitle').textContent = item.title;
  $('#infoClass').textContent = item.classification; $('#infoLocation').textContent = item.location;
  $('#infoDate').textContent = item.date; $('#infoStory').textContent = item.story;
  $('#infoAction').innerHTML = `${['REVERSE THE CLOCK','CALL THE STORM','TURN THE STAIR','AWAKEN THE HEART','OPEN THE BOOK','CHANGE THE DREAM','CROSS THE REFLECTION','AWAKEN THE ORIGIN'][activeIndex]} <span>↗</span>`;
  $('#infoPanel').classList.add('open'); $('#infoPanel').setAttribute('aria-hidden', 'false');
  $('#roomCopy').classList.remove('visible'); $('#objectCue').style.opacity = '0';
  gsap.to(camera.position, { x,y:2.95,z:6.3,duration:duration(1.5),ease:'power3.inOut',overwrite:true });
  gsap.to(cameraTarget, { x,y:2.45,z:-.1,duration:duration(1.5),ease:'power3.inOut',onUpdate:()=>camera.lookAt(cameraTarget) });
  gsap.to(camera, { fov:33,duration:duration(1.4),onUpdate:()=>camera.updateProjectionMatrix() });
  gsap.to(ambient, { intensity:.13,duration:duration(.7) });
}
function closeInfo() {
  if (!selected) return;
  selected = false; $('#infoPanel').classList.remove('open'); $('#infoPanel').setAttribute('aria-hidden', 'true');
  const pose = cameraPose(progress, { reducedMotion });
  gsap.to(camera.position, { x:pose.position.x,y:pose.position.y,z:pose.position.z,duration:duration(1.15),ease:'power2.inOut',overwrite:true });
  gsap.to(cameraTarget, { x:pose.target.x,y:pose.target.y,z:pose.target.z,duration:duration(1.15),ease:'power2.inOut',onUpdate:()=>camera.lookAt(cameraTarget) });
  gsap.to(camera, { fov:pose.fov,duration:duration(1.15),onUpdate:()=>camera.updateProjectionMatrix() });
  gsap.to(ambient, { intensity:.28,duration:duration(.8) });
  $('#roomCopy').classList.toggle('visible',entered&&progress<=6.76); $('#objectCue').style.opacity=entered?'1':'0';
}
$('#inspectButton').addEventListener('click', openInfo); $('#finalInspect').addEventListener('click', openInfo); $('#closeInfo').addEventListener('click', closeInfo);
function showToast(text) { const toast=$('#toast');toast.textContent=text;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),3300); }
$('#infoAction').addEventListener('click', () => {
  if (!selectedArtifact) return;
  const message = activateArtifact(selectedArtifact); showToast(message);
  if (activeIndex === 2) architecture.rooms[2].userData.turned = selectedArtifact.userData.turned;
  if (activeIndex === 6) mirrorWorld.setReveal?.(selectedArtifact.userData.reveal);
  if (activeIndex === 7 && selectedArtifact.userData.awaken) {
    gsap.to(camera.position,{z:5.4,duration:duration(2.2),ease:'power2.inOut'});
    gsap.to(ambient,{intensity:.5,duration:duration(2.4)});
    gsap.to(scene.fog,{density:.006,duration:duration(2.5)});
  } else if (activeIndex === 7) {
    gsap.to(scene.fog,{density:.0115,duration:duration(1.2)});gsap.to(ambient,{intensity:.28,duration:duration(1.2)});
  }
  if (activeIndex === 0) $('#infoNote').textContent = selectedArtifact.userData.reversed ? 'The escapement releases. The hands and gear train return through their path.' : 'The clock resumes its impossible remembering.';
  if (activeIndex === 4) $('#infoNote').textContent = selectedArtifact.userData.open ? 'The book is open. Its illustrations are changing as you watch.' : 'The unwritten pages settle into silence.';
  if (activeIndex === 6) $('#infoNote').textContent = selectedArtifact.userData.reveal ? 'A live otherworld now fills the glass.' : 'The far corridor recedes beyond the glass.';
});

const interactor = new ArtifactInteractor({
  canvas, camera, artifacts, activeIndex:()=>activeIndex, enabled:()=>entered, locked:()=>selected,
  onInspect:openInfo, onSwipe:direction => scrollToPosition(THREE.MathUtils.clamp(activeIndex+direction,0,7)*innerHeight,.85),
  gsap, reducedMotion
});
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeMap(); closeInfo(); }
  if (!entered) return;
  if (['ArrowDown','ArrowRight'].includes(event.key)) { event.preventDefault(); goToRoom(Math.min(7,activeIndex+1)); }
  if (['ArrowUp','ArrowLeft'].includes(event.key)) { event.preventDefault(); goToRoom(Math.max(0,activeIndex-1)); }
  if (event.key === 'Enter' && !selected && document.activeElement === document.body) openInfo();
});

const timer = new THREE.Clock();let lastFrameAt=0;const frameInterval=1000/30;
function frame(now=performance.now()) {
  requestAnimationFrame(frame); if (document.hidden || now-lastFrameAt<frameInterval) return;lastFrameAt=now;
  const dt = Math.min(timer.getDelta(), .05); elapsed += dt;
  const p = entered ? progress : 0;
  if (entered && !selected) {
    const pose = cameraPose(progress, { reducedMotion });
    camera.position.lerp(pose.position, reducedMotion ? .09 : .055);
    cameraTarget.lerp(pose.target, reducedMotion ? .09 : .055);
    camera.fov += (pose.fov-camera.fov)*(reducedMotion ? .08 : .045);
    const parallax = reducedMotion ? 0 : .13;
    camera.position.x += mouseX * parallax; camera.position.y += mouseY * parallax * .4;
    camera.up.set(Math.sin(pose.roll), Math.cos(pose.roll), 0);
    camera.updateProjectionMatrix();
  } else if (!entered) camera.up.set(0,1,0);
  camera.lookAt(cameraTarget);
  dust.rotation.y = Math.sin(elapsed * .04) * .012;
  key.position.set(p*24-4,9,7);key.target.position.set(p*24+2,2,0);key.target.updateMatrixWorld();
  updateArchitecture(architecture, p, elapsed*(reducedMotion ? .15 : 1));
  updateTransitions(architecture, p, elapsed*(reducedMotion ? .15 : 1), reducedMotion);
  artifacts.forEach((artifact,index)=>{if(Math.abs(index-p)<=1.45||(selected&&index===activeIndex))animateArtifact(artifact,elapsed*(reducedMotion ? .15 : 1),dt*(reducedMotion ? .15 : 1),selected&&index===activeIndex)});
  if (progress > 6.7 && !(activeIndex===7&&artifacts[7].userData.awaken)) {
    const reveal = THREE.MathUtils.clamp((progress-6.7)/.3,0,1); scene.fog.density=.0115-reveal*.003; ambient.intensity=.28+reveal*.18;
  } else if (!(activeIndex===7&&artifacts[7].userData.awaken) && !selected) { scene.fog.density=.0115; ambient.intensity=.28; }
  if (progress > 5.2 || selected && activeIndex === 6) mirrorWorld.render(renderer, elapsed);
  renderer.render(scene,camera);
}
let mouseX=0,mouseY=0;
window.addEventListener('pointermove', event => { mouseX=(event.clientX/innerWidth*2-1);mouseY=-(event.clientY/innerHeight*2-1); });
requestAnimationFrame(frame);
function onResize(){resizeWorld();ScrollTrigger.refresh();}
window.addEventListener('resize',onResize);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)timer.getDelta()});
document.body.style.overflowY='hidden';
// Explicit cleanup hook for hot reloads or embedding the museum as a detachable experience.
if (import.meta.hot) import.meta.hot.dispose(() => { interactor.dispose(); audio.dispose(); mirrorWorld.dispose(); disposeWorld(scene); lenis.destroy(); scrollTrigger.kill(); });
