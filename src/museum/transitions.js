import gsap from 'gsap';

/** Real hinged threshold movement; shared by the opening and restart sequences. */
export function animateEntrance(doors, opening, reducedMotion = false) {
  doors.forEach(({ pivot, side }) => gsap.to(pivot.rotation, {
    y: opening ? side * 1.12 : 0,
    duration: reducedMotion ? .08 : opening ? 2.45 : 1.65,
    ease: opening ? 'power3.inOut' : 'power2.inOut', overwrite: true
  }));
}

/** Portals transform around the camera's threshold crossings, not as static picture frames. */
export function updateTransitions(architecture, progress, time, reducedMotion = false) {
  architecture.portals.forEach((portal, index) => {
    const delta = progress - (index + .5);
    const proximity = reducedMotion ? 0 : Math.max(0, 1 - Math.abs(delta) * 2.35);
    portal.rotation.y = Math.sin(time * .16 + index * .8) * .045 + Math.max(-.22, Math.min(.22, delta * proximity * .55));
    portal.userData.outer.rotation.z = time * (.035 + proximity * .42) * (index % 2 ? -1 : 1);
    portal.userData.inner.rotation.z = -time * (.06 + proximity * .34);
    portal.scale.setScalar(1 + proximity * .1 + Math.sin(time * .7 + index) * .006);
  });
}
