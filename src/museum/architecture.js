import * as THREE from 'three';

// Shared architectural palette: eight room identities, one material language.
const stone = new THREE.MeshStandardMaterial({ color: 0x171916, roughness: 0.72, metalness: 0.3 });
const marble = new THREE.MeshStandardMaterial({ color: 0x111310, roughness: 0.19, metalness: 0.82 });
const bronze = new THREE.MeshStandardMaterial({ color: 0x705b37, roughness: 0.29, metalness: 0.82 });
const ivory = new THREE.MeshStandardMaterial({ color: 0xd5cdbb, roughness: 0.42, metalness: 0.12 });
const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x536268, roughness: 0.08, metalness: 0.94, envMapIntensity: 1.8 });
const palette = [0xd4ac68, 0x66cae5, 0xd6c5a2, 0xe86655, 0xd9bf7b, 0x8585ee, 0xb4d5db, 0xffcf73];
const paletteColors = palette.map(color => new THREE.Color(color));
const neutralWhite = new THREE.Color(0xe4e0d5);
const roomLights = [];

function add(parent, geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(...position);
  object.rotation.set(...rotation);
  object.castShadow = false;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
function box(parent, material, position, size, rotation = [0, 0, 0]) {
  return add(parent, new THREE.BoxGeometry(...size), material, position, rotation);
}
function tube(parent, material, points, radius = 0.055, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed, 'catmullrom', 0.24);
  return add(parent, new THREE.TubeGeometry(curve, points.length * 7, radius, 7, closed), material);
}
function torus(parent, material, radius, thickness, position, rotation = [0, 0, 0], segments = 80) {
  return add(parent, new THREE.TorusGeometry(radius, thickness, 10, segments), material, position, rotation);
}
function column(parent, material, pos, height, radius = 0.2) {
  const c = add(parent, new THREE.CylinderGeometry(radius * .68, radius, height, 12), material, [pos[0], pos[1] + height / 2, pos[2]]);
  add(parent, new THREE.CylinderGeometry(radius * 1.5, radius * 1.5, .16, 12), bronze, [pos[0], pos[1] + height, pos[2]]);
  add(parent, new THREE.CylinderGeometry(radius * 1.32, radius * 1.32, .13, 12), bronze, [pos[0], pos[1] + .08, pos[2]]);
  return c;
}
function floorDais(scene, x, accent, radius = 10.3) {
  const dais = add(scene, new THREE.CylinderGeometry(radius, radius + .15, .52, 72), marble, [x, -.34, 0]);
  dais.receiveShadow = true;
  torus(scene, bronze, radius - .12, .045, [x, -.06, 0]);
  torus(scene, new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: .5 }), radius - .48, .016, [x, -.065, 0]);
  // Fine radial inlays share one geometry and are batched as an InstancedMesh.
  const spokes = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .018, radius * 1.82), bronze, 24);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12;
    dummy.position.set(x, -.065, 0);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    spokes.setMatrixAt(i, dummy.matrix);
  }
  scene.add(spokes);
  return dais;
}
function createRotunda(g) {
  const gold = bronze.clone(); gold.color.set(0xa88b55);
  // Concentric suspended crowns, with radial ribs that converge above the clock.
  for (let n = 0; n < 4; n++) torus(g, gold, 4.5 + n * .85, .055 - n * .006, [0, 8.5 - n * .33, -1], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, x = Math.cos(a), z = Math.sin(a);
    tube(g, gold, [[x * 2.3, 3.2, z * 2.3], [x * 4.4, 5.8, z * 4.4 - 1], [x * 6.8, 9.1, z * 6.8 - 1]], .038);
    if (i % 2 === 0) column(g, stone, [x * 7.8, 0, z * 7.8], 6.4, .18);
  }
  const medallion = add(g, new THREE.DodecahedronGeometry(1.35, 0), bronze, [0, 9.2, -1]);
  medallion.scale.set(1, .2, 1);
  g.userData.motion = 'crown';
}
function createOceanAtrium(g) {
  // A broken geodesic canopy, a floating reef and cloud-like alabaster forms.
  for (let i = 0; i < 7; i++) {
    const r = 4.4 + (i % 3) * .68;
    const hoop = torus(g, i % 2 ? bronze : ivory, r, .035, [0, 6.8 + (i % 2) * .36, -1], [i * .19, .2 + i * .43, .12]);
    hoop.userData.orbitSpeed = .025 + i * .003;
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 2.399, r = 6.7 + (i % 3) * .45;
    const rock = add(g, new THREE.DodecahedronGeometry(.55 + (i % 4) * .12, 1), i % 3 ? stone : bronze,
      [Math.cos(a) * r, 3.5 + (i % 4) * .9, Math.sin(a) * r - 1]);
    rock.scale.y = .45;
    rock.userData.bob = i * .7; rock.userData.baseY = rock.position.y;
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const cloud = add(g, new THREE.IcosahedronGeometry(.7 + j * .18, 1), ivory,
        [side * (4.8 + j * .5), 6.4 + Math.sin(j) * .5, -2 - j * .35]);
      cloud.scale.set(1.5, .42, .64); cloud.material = ivory.clone(); cloud.material.transparent = true; cloud.material.opacity = .46;
      cloud.userData.cloud = side * (j + 1); cloud.userData.baseX = cloud.position.x;
    }
  }
  g.userData.motion = 'tide';
}
function createParadoxTower(g) {
  // Four independent stair flights rise in mutually inconsistent directions.
  const stairMat = ivory.clone();
  for (let flight = 0; flight < 4; flight++) {
    const fg = new THREE.Group(); fg.position.set(0, .35 + flight * .42, -2.2); fg.rotation.y = flight * Math.PI / 2;
    g.add(fg);
    const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(1.55, .15, .72), stairMat, 14);
    const d = new THREE.Object3D();
    for (let s = 0; s < 14; s++) {
      d.position.set(-4.9 + s * .72, s * .31, 0);
      d.rotation.z = -.22;
      d.updateMatrix(); steps.setMatrixAt(s, d.matrix);
    }
    fg.add(steps);
    const rail = tube(fg, bronze, [[-5.5,.2,-.45],[-2.5,2,-.45],[.2,4.4,-.45],[4.8,4.9,-.45]], .045);
    rail.userData.flight = flight;
    g.userData.flights ??= []; g.userData.flights.push(fg);
  }
  // A looped arch that appears to connect the bottom step back to its own landing.
  for (let j = 0; j < 3; j++) {
    const arch = torus(g, j === 1 ? ivory : bronze, 3.5 + j * .5, .07, [0, 4.5 + j * 1.2, -2], [Math.PI / 2 + j * .32, .2 + j * .44, 0]);
    arch.scale.set(1.5, .8, 1);
  }
  g.userData.motion = 'paradox';
}
function createRibChamber(g) {
  // A vaulted anatomical nave: ribs, vertebral spine, and suspended gear-like halos.
  for (let i = 0; i < 13; i++) {
    const z = 3.5 - i * .58, span = 7.2 - Math.abs(i - 6) * .16;
    tube(g, i % 3 ? bronze : ivory,
      [[-span,0,z],[-span*.86,3.8,z],[-span*.53,7.2,z],[-span*.16,8.2,z],[0,7.8,z],
       [span*.16,8.2,z],[span*.53,7.2,z],[span*.86,3.8,z],[span,0,z]], .075);
  }
  for (let j = 0; j < 5; j++) {
    const halo = torus(g, bronze, 2.2 + j * .6, .045, [0, 4.1 + j * .6, -1], [Math.PI / 2, .14 * j, .07 * j]);
    halo.userData.orbitSpeed = .018 * (j % 2 ? -1 : 1);
  }
  for (let side of [-1, 1]) tube(g, ivory, [[side*7,0,-4],[side*6,3,-2],[side*5,5,0],[side*6,8,2]], .09);
  g.userData.motion = 'heartbeat';
}
function createArchive(g) {
  // Leaning galleries of books: the shelves fold toward a vanishing point.
  const shelf = new THREE.Group(); g.add(shelf);
  for (let side of [-1, 1]) {
    for (let bay = 0; bay < 4; bay++) {
      const x = side * (5.9 + bay * .78), z = -3.6 - bay * .92;
      const rack = new THREE.Group(); rack.position.set(x, .25, z); rack.rotation.y = side * (-.08 - bay * .09); rack.rotation.z = side * .035; shelf.add(rack);
      for (let level = 0; level < 4; level++) {
        box(rack, bronze, [0, level * 1.75, 0], [2.3, .09, .65]);
        box(rack, stone, [-1.12, level * 1.75 + .83, 0], [.12, 1.65, .65]);
        box(rack, stone, [1.12, level * 1.75 + .83, 0], [.12, 1.65, .65]);
      }
      const bookGeom = new THREE.BoxGeometry(.17, .86, .42), bookMat = new THREE.MeshStandardMaterial({ color: 0x725c3d, roughness: .57, metalness: .18 });
      const books = new THREE.InstancedMesh(bookGeom, bookMat, 48); const dummy = new THREE.Object3D();
      for (let b = 0; b < 48; b++) {
        const level = Math.floor(b / 12), slot = b % 12;
        dummy.position.set(-.94 + slot * .16, level * 1.75 + .51, (slot % 3) * .045 - .06);
        dummy.rotation.z = (slot % 4 - 1.5) * .025; dummy.scale.y = .76 + ((b * 17) % 8) * .055; dummy.updateMatrix();
        books.setMatrixAt(b, dummy.matrix);
        books.setColorAt(b, new THREE.Color().setHSL(.05 + (b % 9) * .012, .3 + (b % 3) * .08, .25 + (b % 5) * .035));
      }
      rack.add(books);
    }
  }
  for (let i = 0; i < 5; i++) {
    const leaf = add(g, new THREE.PlaneGeometry(.82, 1.1), new THREE.MeshBasicMaterial({ color: 0xd9cda8, side: THREE.DoubleSide, transparent: true, opacity: .76 }),
      [-3 + i * 1.3, 6.5 + (i % 2), -1 - i * .3], [0, i * .5, .22 * i]);
    leaf.userData.leaf = i;
  }
  g.userData.archive = shelf; g.userData.motion = 'pages';
}
function createObservatory(g) {
  // A large armillary instrument fills the room's roof and spills into the void.
  for (let i = 0; i < 9; i++) {
    const ring = torus(g, i % 3 === 0 ? ivory : bronze, 4.5 + i * .42, .035, [0, 7.6 + Math.sin(i) * .42, -1], [i * .31, Math.PI / 2 + i * .24, i * .17]);
    ring.userData.orbitSpeed = .018 + i * .002;
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const p = add(g, new THREE.OctahedronGeometry(.22 + (i % 4) * .07), i % 2 ? ivory : bronze,
      [Math.cos(a) * 7.2, 4.5 + Math.sin(a * 2) * 1.4, Math.sin(a) * 6.6 - 1]);
    p.userData.orbit = a;
  }
  g.userData.motion = 'orrery';
}
function createMirrorHall(g) {
  // A hall of offset, angled silver planes doubles and fractures its perspective.
  for (let side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const panel = add(g, new THREE.PlaneGeometry(2.2, 7.8 - i * .36), mirrorMat,
        [side * (7.8 - i * .32), 3.7, -5.3 + i * 2.2], [0, side * (.22 + i * .08), side * .025]);
      panel.userData.panel = side * (i + 1);
      const rim = box(g, bronze, [side * (7.8 - i * .32), 7.6, -5.3 + i * 2.2], [2.35,.06,.12], [0,side*(.22+i*.08),0]);
      rim.userData.rim = i;
    }
  }
  for (let i = 0; i < 4; i++) {
    const frame = new THREE.Group(); frame.position.set(0, 0, -3 - i * 2.6); frame.scale.setScalar(1 - i * .12); g.add(frame);
    const w = 6.4, h = 7.5;
    box(frame, bronze, [-w/2,h/2,0], [.12,h,.13]); box(frame, bronze, [w/2,h/2,0], [.12,h,.13]);
    box(frame, ivory, [0,h,0], [w+.1,.12,.13]); frame.userData.frameIndex = i;
  }
  g.userData.motion = 'reflection';
}
function createOriginSanctum(g) {
  // Nothing encloses the final room: a few impossible planes hang in a dark void.
  const lattice = new THREE.Group(); g.add(lattice);
  for (let i = 0; i < 7; i++) {
    const ring = torus(lattice, i % 2 ? ivory : bronze, 4.2 + i * .48, .036, [0, 4.6 + (i % 3) * .68, -1], [Math.PI/2 + i*.41, .25+i*.24, i*.37]);
    ring.userData.orbitSpeed = .018 + i * .004;
  }
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399, r = 5.7 + (i % 4) * .43;
    const shard = add(lattice, new THREE.IcosahedronGeometry(.24 + (i % 3) * .06), i % 3 ? bronze : ivory,
      [Math.cos(a) * r, 1.2 + (i * 7 % 11) * .66, Math.sin(a) * r - 1]);
    shard.rotation.set(a, i * .37, i * .19); shard.userData.shard = i;
  }
  const monolith = box(g, stone, [-7.3, 4.3, -3], [.12, 8.6, .12], [.16, .22, -.18]);
  const levitating = add(g, new THREE.TetrahedronGeometry(2.2, 0), bronze, [7.1, 6.4, -3]);
  levitating.scale.set(.5, 1.6, .6); levitating.userData.float = true;
  g.userData.lattice = lattice; g.userData.motion = 'origin';
}
const builders = [createRotunda, createOceanAtrium, createParadoxTower, createRibChamber, createArchive, createObservatory, createMirrorHall, createOriginSanctum];

function createPortal(scene, x, color, index) {
  const group = new THREE.Group(); group.position.set(x, 3.6, -1.5); scene.add(group);
  const portalMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .26, roughness: .22, metalness: .65 });
  const frameGeometry = index === 1 ? new THREE.TorusKnotGeometry(2.45, .075, 72, 8, 2, 3) : new THREE.TorusGeometry(3.15, .075, 10, [64, 12, 8, 6, 5, 10, 4][index]);
  const outer = add(group, frameGeometry, portalMat); outer.scale.set(1.1, 1.25, 1);
  const inner = torus(group, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .78 }), 2.45, .018, [0, 0, .08]); inner.scale.set(1.1, 1.25, 1);
  const cross = box(group, portalMat, [0, 0, -.05], [.025, 6.6, .06]);
  cross.rotation.z = Math.PI * .1;
  group.userData.index = index; group.userData.outer = outer; group.userData.inner = inner;
  return group;
}

export function createArchitecture(scene) {
  const rooms = [], portals = [], doors = [], lights = [];
  const sharedDoorMat = new THREE.MeshStandardMaterial({ color: 0x171811, metalness: .65, roughness: .3 });
  for (let i = 0; i < 8; i++) {
    const x = i * 24, group = new THREE.Group(); group.position.x = x; group.userData.index = i;
    scene.add(group); rooms.push(group); floorDais(scene, x, palette[i]); builders[i](group);
    // Every room receives its own unboxed spatial gesture, never a repeated four-wall shell.
    if (i !== 7) {
      const portal = createPortal(scene, x + 12, palette[i + 1], i); portals.push(portal);
      const passage = box(scene, stone, [x + 12, -.22, 0], [4.4, .35, 5.2]); passage.receiveShadow = true;
      const line = torus(scene, new THREE.MeshBasicMaterial({ color: palette[i + 1], transparent: true, opacity: .32 }), 2.8, .022, [x + 12, 3.4, 1.3]); line.scale.set(1, 1.18, 1);
      line.userData.passageIndex = i;
    }
  }
  // Two traveling spotlights and one fill light preserve room color while keeping shader light loops small.
  const spotA = new THREE.SpotLight(palette[0], 145, 34, Math.PI / 4.5, .68, 1.45);
  const spotB = new THREE.SpotLight(palette[0], 62, 27, Math.PI / 3.6, .72, 1.7);
  [spotA,spotB].forEach((spot,index)=>{spot.castShadow=false;spot.shadow.mapSize.set(512,512);spot.userData.baseIntensity=index===0?145:62;scene.add(spot,spot.target);lights.push(spot)});
  const accent = new THREE.PointLight(palette[0], 18, 17, 2); scene.add(accent);
  // Monumental entrance leaves, with real pivot hinges for the opening sequence.
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(side * 2.05, 3.45, 3.6); scene.add(pivot);
    const panel = box(pivot, sharedDoorMat, [-side * 2.05, 0, 0], [4.1, 6.9, .32]); panel.castShadow = true;
    box(pivot, bronze, [-side * 2.05, 0, .2], [3.55, 6.35, .035]);
    box(pivot, new THREE.MeshBasicMaterial({ color: 0xc5a76a }), [-side * 2.05, 0, .225], [.028, 6.1, .02]);
    doors.push({ pivot, side });
  }
  return { rooms, portals, doors, roomLights: lights, accent };
}

export function updateArchitecture(architecture, progress, time) {
  const { rooms, roomLights, accent } = architecture;
  rooms.forEach((group, i) => {
    const distance = Math.abs(progress - i), strength = Math.max(0, 1 - distance);
    if (distance > 1.6) return;
    const type = group.userData.motion;
    if (type === 'crown') group.rotation.y = Math.sin(time * .11) * .035;
    if (type === 'tide') {
      group.children.forEach(o => {
        if (o.userData.orbitSpeed) { o.rotation.y += o.userData.orbitSpeed * .008; o.rotation.z += o.userData.orbitSpeed * .004; }
        if (o.userData.bob !== undefined) o.position.y = o.userData.baseY + Math.sin(time * .45 + o.userData.bob) * .13;
        if (o.userData.cloud !== undefined) o.position.x = o.userData.baseX + Math.sin(time * .12 + o.userData.cloud) * .08;
      });
    }
    if (type === 'paradox') group.userData.flights?.forEach((flight, k) => {
      flight.rotation.y = k * Math.PI / 2 + Math.sin(time * .14 + k) * .025 + (group.userData.turned ? Math.PI / 2 : 0);
    });
    if (type === 'heartbeat') group.children.forEach(o => { if (o.userData.orbitSpeed) o.rotation.y += o.userData.orbitSpeed * (1 + strength * .8); });
    if (type === 'pages') group.children.forEach(o => { if (o.userData.leaf !== undefined) o.rotation.y = Math.sin(time * .32 + o.userData.leaf) * .18; });
    if (type === 'orrery') group.children.forEach(o => { if (o.userData.orbitSpeed) { o.rotation.x += o.userData.orbitSpeed; o.rotation.y += o.userData.orbitSpeed * .65; } });
    if (type === 'reflection') group.rotation.y = Math.sin(time * .08) * .025;
    if (type === 'origin') { group.userData.lattice.rotation.y = time * .018; group.userData.lattice.rotation.z = Math.sin(time * .09) * .025; }
  });
  const roomIndex=Math.floor(Math.min(7,progress)),roomX=progress*24+1.8;
  const spotA=roomLights[0],spotB=roomLights[1];
  spotA.position.set(roomX+3.8,9.4,5.5);spotA.target.position.set(roomX,2.2,0);
  spotB.position.set(roomX-4.8,7.2,-3.8);spotB.target.position.set(roomX+1.1,2.5,-1.4);
  const lightBlend=progress<7?progress-roomIndex:0,nextColor=paletteColors[Math.min(7,roomIndex+1)];
  spotA.color.copy(paletteColors[roomIndex]).lerp(nextColor,lightBlend);
  spotB.color.copy(spotA.color).lerp(neutralWhite,.42);
  spotA.intensity=145;spotB.intensity=62;spotA.target.updateMatrixWorld();spotB.target.updateMatrixWorld();
  const roomA=Math.floor(Math.max(0,Math.min(6,progress))),blend=Math.max(0,Math.min(1,progress-roomA));
  accent.color.copy(paletteColors[roomA]).lerp(paletteColors[Math.min(7,roomA+1)],blend);
  accent.position.set(progress*24-4.4,4.1,-1.8);accent.intensity=14+Math.sin(time*.7)*1.2;
}
