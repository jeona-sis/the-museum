import * as THREE from 'three';

export function createWorld(canvas) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x080908); scene.fog = new THREE.FogExp2(0x080908, .0115);
  const camera = new THREE.PerspectiveCamera(41, innerWidth / innerHeight, .1, 500);
  camera.position.set(0, 3.6, 18); camera.lookAt(0, 3.1, 0);
  let renderer, webglUnavailable = false;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (error) {
    webglUnavailable = true;
    renderer = { shadowMap: {}, setPixelRatio(){}, setSize(){}, compile(){}, render(){}, getRenderTarget(){return null;}, setRenderTarget(){}, clear(){} };
    const notice = document.createElement('div'); notice.setAttribute('role', 'status');
    notice.textContent = '3D rendering is unavailable in this browser. Exhibition stories and navigation remain accessible.';
    notice.style.cssText = 'position:fixed;z-index:30;left:50%;bottom:20px;transform:translateX(-50%);background:#10110f;color:#e9e3d5;padding:12px 18px;border:1px solid #806e4c;font:11px/1.5 sans-serif;text-align:center;max-width:90vw;pointer-events:none';
    document.body.append(notice); canvas.style.display = 'none';
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 700 ? .95 : 1.15));
  renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.HemisphereLight(0xb5b7b3, 0x17140d, .72));
  const ambient = new THREE.AmbientLight(0x95876d, .28); scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffd99d, 1.7); key.position.set(-4, 9, 7); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -16; key.shadow.camera.right = 16;
  key.shadow.camera.top = 12;key.shadow.mapSize.set(768,768); key.shadow.camera.bottom = -8; key.shadow.bias = -.00015; scene.add(key, key.target);
  const dustCount = 760, positions = new Float32Array(dustCount * 3), colors = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = Math.random() * 190 - 8; positions[i * 3 + 1] = Math.random() * 9 + .3; positions[i * 3 + 2] = Math.random() * 16 - 7;
    const color = new THREE.Color().setHSL(.105 + Math.random() * .025, .28, .36 + Math.random() * .25); colors.set([color.r, color.g, color.b], i * 3);
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3)); geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const dust = new THREE.Points(geometry, new THREE.PointsMaterial({ size: .024, vertexColors: true, transparent: true, opacity: .42, depthWrite: false })); scene.add(dust);
  function resize() {
    camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < 700 ? 48 : 41; camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 700 ? .95 : 1.15)); renderer.setSize(innerWidth, innerHeight);
  }
  function dispose(worldScene) {
    geometry.dispose(); dust.material.dispose();
    if (worldScene) {
      const geometries = new Set(), materials = new Set(), textures = new Set();
      worldScene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
        list.forEach(material => { materials.add(material); Object.values(material).forEach(value => { if (value?.isTexture) textures.add(value); }); });
      });
      geometries.forEach(item => item.dispose()); textures.forEach(item => item.dispose()); materials.forEach(item => item.dispose());
    }
    renderer.dispose?.();
  }
  return { scene, camera, renderer, ambient, key, dust, resize, dispose, webglUnavailable };
}
