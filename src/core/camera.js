import * as THREE from 'three';

/** A keyed path through the connected rooms. At keyframes the camera composes on the artifact;
 * between them it dips through the portal, advances its gaze and subtly changes roll/focal length. */
export function cameraPose(progress, { reducedMotion = false } = {}) {
  const p = THREE.MathUtils.clamp(progress, 0, 7);
  const room = Math.min(6, Math.floor(p));
  const t = p - room;
  const arc = reducedMotion ? 0 : Math.sin(Math.PI * t);
  const x = p * 24 + 2.3;
  return {
    position: new THREE.Vector3(x, 3.45 + arc * .62, 11.8 - arc * 2.65),
    target: new THREE.Vector3(x + arc * 2.2, 2.35 + arc * .3, -arc * .45),
    roll: reducedMotion ? 0 : Math.sin(Math.PI * t) * (room % 2 ? -.065 : .065),
    fov: 41 + arc * 5.5
  };
}

export function applyCameraPose(camera, pose, smooth = .06) {
  camera.position.lerp(pose.position, smooth);
  camera.fov += (pose.fov - camera.fov) * smooth;
  camera.up.set(Math.sin(pose.roll), Math.cos(pose.roll), 0);
  camera.lookAt(pose.target);
  camera.updateProjectionMatrix();
}
