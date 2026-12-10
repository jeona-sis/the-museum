import * as THREE from 'three';

/** A live, independently rendered impossible gallery seen through the Future Mirror. */
export function createMirrorWorld() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x101927); scene.fog = new THREE.Fog(0x101927, 10, 45);
  scene.add(new THREE.HemisphereLight(0x9cbcd4, 0x090b12, 1.2));
  const key = new THREE.PointLight(0x9ce7ff, 38, 30, 1.7); key.position.set(-3, 6, 2); scene.add(key);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd0b777, metalness: .86, roughness: .22, emissive: 0x4c3820, emissiveIntensity: .25 });
  const silver = new THREE.MeshStandardMaterial({ color: 0x526879, metalness: .82, roughness: .16 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x131820, metalness: .24, roughness: .64 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 48), new THREE.MeshStandardMaterial({ color: 0x10141b, metalness: .8, roughness: .16 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, -.2, -12); scene.add(floor);
  // Impossible vanishing-point frames, receding and rotating through a corridor that is not the real room.
  for (let i = 0; i < 9; i++) {
    const z = -3 - i * 3.4, scale = 1 - i * .075, frame = new THREE.Group();
    frame.position.set(Math.sin(i * .92) * .8, 2.2 + Math.cos(i * .7) * .16, z); frame.scale.setScalar(scale); frame.rotation.y = (i % 2 ? 1 : -1) * (.08 + i * .012); scene.add(frame);
    const w = 5.7, h = 4.7, d = .16;
    for (const x of [-w / 2, w / 2]) { const m = new THREE.Mesh(new THREE.BoxGeometry(d, h, d), i % 2 ? silver : gold); m.position.set(x, 0, 0); frame.add(m); }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + d, d, d), gold); lintel.position.y = h / 2; frame.add(lintel);
    const floorBeam = new THREE.Mesh(new THREE.BoxGeometry(w + d, d, d), silver); floorBeam.position.y = -h / 2; frame.add(floorBeam);
  }
  // A suspended alternative stair, mirrored in impossible directions.
  for (let side of [-1, 1]) {
    const stair = new THREE.Group(); stair.position.set(side * 2.4, .1, -7); stair.rotation.z = side * .36; scene.add(stair);
    for (let i = 0; i < 12; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.2, .13, .78), i % 3 ? silver : gold);
      step.position.set(side * i * .34, i * .34, 0); stair.add(step);
    }
  }
  // Silhouettes and floating objects are scene geometry, not a painted card.
  const silhouettes = [];
  for (let i = 0; i < 3; i++) {
    const figure = new THREE.Group(); figure.position.set(-1.2 + i * 1.3, 1.1, -8 - i * 5); scene.add(figure);
    const material = new THREE.MeshStandardMaterial({ color: 0x0b1017, roughness: .75, emissive: 0x172536, emissiveIntensity: .4 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .8, 5, 10), material); body.position.y = .55; figure.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.23, 14, 12), material); head.position.y = 1.25; figure.add(head);
    figure.userData.phase = i * 2.1; silhouettes.push(figure);
  }
  const fragments = [];
  for (let i = 0; i < 18; i++) {
    const object = new THREE.Mesh(i % 3 ? new THREE.OctahedronGeometry(.17 + (i % 4) * .035) : new THREE.TetrahedronGeometry(.22), i % 2 ? gold : silver);
    object.position.set(Math.sin(i * 2.4) * (1.8 + i % 4), .7 + (i * 7 % 19) * .19, -2.5 - (i * 11 % 34));
    object.userData.phase = i * .8; scene.add(object); fragments.push(object);
  }
  const portal = new THREE.Mesh(new THREE.TorusGeometry(1.5, .045, 9, 64), new THREE.MeshBasicMaterial({ color: 0x90d9f4 }));
  portal.position.set(.2, 2.2, -30); scene.add(portal);
  const camera = new THREE.PerspectiveCamera(44, 512 / 768, .1, 100);
  let revealed = false;
  const target = new THREE.WebGLRenderTarget(512, 768, { depthBuffer: true, stencilBuffer: false, samples: 2 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  return {
    scene, camera, target, silhouettes, fragments, portal,
    setReveal(value) { revealed = !!value; },
    render(renderer, time) {
      const distance = revealed ? 1.1 : 3.5;
      camera.position.set(Math.sin(time * .16) * (revealed ? .18 : .46), 2.15 + Math.sin(time * .22) * .12, distance);
      camera.lookAt(Math.sin(time * .1) * (revealed ? .9 : .5), 2.15, revealed ? -5.2 : -11);
      silhouettes.forEach((figure, i) => { figure.position.x = -1.2 + i * 1.3 + Math.sin(time * .36 + figure.userData.phase) * .34; figure.position.y = 1.05 + Math.sin(time * .65 + i) * .12; });
      fragments.forEach((o, i) => { o.rotation.x += .004 + i % 3 * .001; o.rotation.y += .006; o.position.y += Math.sin(time * .7 + o.userData.phase) * .0012; });
      portal.rotation.z = time * .08; portal.scale.setScalar(1 + Math.sin(time * .8) * .055);
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(previous);
    },
    dispose() { target.dispose(); const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>materials.add(m))});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose()); }
  };
}
