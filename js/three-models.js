import * as THREE from "three";

/**
 * Procedural brushed metal / micro-wear roughness & bump texture.
 */
function createBrushedMetalTexture(base = 140, contrast = 35) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, 256, 256);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 420; i++) {
    const y = rand() * 256;
    const v = Math.floor(base + (rand() - 0.5) * contrast * 2);
    ctx.strokeStyle = `rgba(${v},${v},${v},0.45)`;
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + (rand() - 0.5) * 4);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Procedural Cordura / Kevlar fabric weave bump texture.
 */
function createCorduraTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#7a7a7a";
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      ctx.fillStyle = (x + y) % 8 === 0 ? "#a4a4a4" : "#565656";
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

/**
 * Procedural Weapon Case front decal texture (stencil + hazard markings).
 */
function createCaseDecalTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#2b3035";
  ctx.fillRect(0, 0, 512, 256);

  // Subtle hazard stripe band
  ctx.fillStyle = "#d88936";
  for (let x = -40; x < 540; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 18, 0);
    ctx.lineTo(x - 6, 32);
    ctx.lineTo(x - 24, 32);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#e7e3d8";
  ctx.font = "bold 36px monospace";
  ctx.fillText("SUPPLY CASE // 01", 34, 112);

  ctx.fillStyle = "#9aa3aa";
  ctx.font = "22px monospace";
  ctx.fillText("PORTFOLIO OPERATIONS POOL", 34, 152);

  ctx.strokeStyle = "#d88936";
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 48, 480, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural Case-Hardened / Anodized Blue-Steel Karambit blade texture.
 */
function createKarambitBladeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, "#4a7c9b");
  grad.addColorStop(0.35, "#2b526e");
  grad.addColorStop(0.62, "#8aa8bc");
  grad.addColorStop(0.82, "#c29b59");
  grad.addColorStop(1, "#355e7a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural C4 / Diagnostic LCD screen texture.
 */
function createLcdTexture(text = "00:40", sub = "ARMED // SIM") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#16241a";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#3f6349";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 116);

  ctx.fillStyle = "#9de0a8";
  ctx.font = "bold 56px monospace";
  ctx.fillText(text, 34, 72);
  ctx.font = "18px monospace";
  ctx.fillText(sub, 36, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Shared PBR material library.
 */
export function createMaterialLibrary() {
  const metalRough = createBrushedMetalTexture(120, 40);
  const corduraBump = createCorduraTexture();
  const caseDecal = createCaseDecalTexture();
  const bladeTex = createKarambitBladeTexture();
  const c4Lcd = createLcdTexture("7355608", "OBJECTIVE // C4");
  const defuseLcd = createLcdTexture("DEFUSE", "DIAG // READY");

  return {
    gunmetal: new THREE.MeshStandardMaterial({
      color: 0x32383d,
      roughness: 0.36,
      metalness: 0.84,
      roughnessMap: metalRough,
      bumpMap: metalRough,
      bumpScale: 0.008,
    }),
    darkPolymer: new THREE.MeshStandardMaterial({
      color: 0x1b1e21,
      roughness: 0.62,
      metalness: 0.14,
      bumpMap: corduraBump,
      bumpScale: 0.008,
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0xaab3ba,
      roughness: 0.24,
      metalness: 0.92,
      roughnessMap: metalRough,
    }),
    karambitBlade: new THREE.MeshStandardMaterial({
      map: bladeTex,
      roughness: 0.18,
      metalness: 0.92,
      roughnessMap: metalRough,
    }),
    accentOrange: new THREE.MeshStandardMaterial({
      color: 0xd88936,
      roughness: 0.38,
      metalness: 0.55,
    }),
    brassGold: new THREE.MeshStandardMaterial({
      color: 0xc99c47,
      roughness: 0.26,
      metalness: 0.88,
      roughnessMap: metalRough,
    }),
    corduraOlive: new THREE.MeshStandardMaterial({
      color: 0x4b5343,
      roughness: 0.82,
      metalness: 0.06,
      bumpMap: corduraBump,
      bumpScale: 0.018,
    }),
    c4Tan: new THREE.MeshStandardMaterial({
      color: 0xa8997c,
      roughness: 0.85,
      metalness: 0.05,
      bumpMap: corduraBump,
      bumpScale: 0.015,
    }),
    oliveCastIron: new THREE.MeshStandardMaterial({
      color: 0x4c5642,
      roughness: 0.5,
      metalness: 0.58,
      bumpMap: metalRough,
      bumpScale: 0.015,
    }),
    stoneBase: new THREE.MeshStandardMaterial({
      color: 0x262a2d,
      roughness: 0.82,
      metalness: 0.18,
    }),
    caseDecalMat: new THREE.MeshStandardMaterial({
      map: caseDecal,
      roughness: 0.45,
      metalness: 0.4,
    }),
    c4LcdMat: new THREE.MeshStandardMaterial({
      map: c4Lcd,
      emissiveMap: c4Lcd,
      emissive: 0x3b6e44,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    }),
    defuseLcdMat: new THREE.MeshStandardMaterial({
      map: defuseLcd,
      emissiveMap: defuseLcd,
      emissive: 0x3b6e44,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    }),
    wireRed: new THREE.MeshStandardMaterial({ color: 0xb84a3c, roughness: 0.5 }),
    wireBlue: new THREE.MeshStandardMaterial({ color: 0x5c859e, roughness: 0.5 }),
    wireYellow: new THREE.MeshStandardMaterial({ color: 0xd88936, roughness: 0.5 }),
    ledRed: new THREE.MeshStandardMaterial({
      color: 0xc94234,
      emissive: 0xc94234,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
  };
}

/**
 * Helper to create a rounded rectangle Shape for ExtrudeGeometry.
 */
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Sculpted, detailed CS2-inspired Weapon Case with beveled shell, corner bumpers,
 * hinges, dual latches, brass padlock, carry handles, lid ribs, and stencil decal.
 */
export function createWeaponCase(mats) {
  const group = new THREE.Group();
  group.name = "WeaponCase";

  // Beveled lower shell
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.76, 0.48, 0.045), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, mats.gunmetal);
  body.position.y = 0.24;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Recessed gasket rim
  const rimGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.78, 0.5, 0.045), {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, mats.darkPolymer);
  rim.position.y = 0.265;
  group.add(rim);

  // Beveled upper lid
  const lidGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.76, 0.48, 0.045), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  lidGeo.rotateX(Math.PI / 2);
  const lid = new THREE.Mesh(lidGeo, mats.darkPolymer);
  lid.position.y = 0.355;
  lid.castShadow = true;
  group.add(lid);

  // Structural lid ribs
  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 0.42), mats.gunmetal);
    rib.position.set(i * 0.135, 0.375, 0);
    rib.castShadow = true;
    group.add(rib);
  }

  // Corner metal reinforcements (8 corners)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.34, 0.085), mats.brushedSteel);
      bumper.position.set(sx * 0.355, 0.19, sz * 0.215);
      bumper.castShadow = true;
      group.add(bumper);
    }
  }

  // Front stencil decal plate
  const decalPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.15, 0.014), mats.caseDecalMat);
  decalPlate.position.set(0, 0.13, 0.258);
  group.add(decalPlate);

  // Dual front draw-latches + back hinges
  for (const sx of [-1, 1]) {
    const latchBase = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.03), mats.accentOrange);
    latchBase.position.set(sx * 0.22, 0.25, 0.262);
    group.add(latchBase);

    const latchBail = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 16), mats.brushedSteel);
    latchBail.position.set(sx * 0.22, 0.2, 0.275);
    group.add(latchBail);

    // Rear hinges
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 10), mats.brushedSteel);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(sx * 0.22, 0.26, -0.258);
    group.add(hinge);

    // Side carry handles
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.065, 0.014, 8, 18, Math.PI),
      mats.brushedSteel
    );
    handle.rotation.z = Math.PI;
    handle.rotation.y = Math.PI / 2;
    handle.position.set(sx * 0.405, 0.18, 0);
    group.add(handle);
  }

  // Brass Padlock with U-shackle on right latch
  const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.028), mats.brassGold);
  lockBody.position.set(0.285, 0.19, 0.275);
  group.add(lockBody);

  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 16, Math.PI), mats.brushedSteel);
  shackle.position.set(0.285, 0.225, 0.275);
  group.add(shackle);

  return group;
}

/**
 * Sculpted Karambit collectible with dual-bevel hawkbill blade, fuller groove,
 * contoured ergonomic handle scales, pivot screws, and beveled finger ring.
 */
export function createKarambit(mats) {
  const group = new THREE.Group();
  group.name = "Karambit";

  // Swept hawkbill blade profile
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.02, 0.03);
  bladeShape.quadraticCurveTo(0.26, 0.19, 0.54, -0.04); // Spine curve to tip
  bladeShape.quadraticCurveTo(0.3, 0.04, 0.04, -0.06); // Cutting edge curve
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  bladeGeo.translate(0, 0, -0.007);
  const blade = new THREE.Mesh(bladeGeo, mats.karambitBlade);
  blade.castShadow = true;
  group.add(blade);

  // Curved handle tang + ergonomic scales
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, -0.01, 0),
    new THREE.Vector3(-0.14, -0.05, 0),
    new THREE.Vector3(-0.31, -0.14, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 20, 0.044, 12, false);
  handleGeo.scale(1, 1.18, 0.68);
  const handle = new THREE.Mesh(handleGeo, mats.darkPolymer);
  handle.castShadow = true;
  group.add(handle);

  // Finger-grip ridges & pivot screws
  for (let i = 0; i < 3; i++) {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.066, 12), mats.brushedSteel);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(-0.04 - i * 0.11, -0.02 - i * 0.04, 0);
    group.add(screw);
  }

  // Beveled tactical finger ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 14, 32), mats.brushedSteel);
  ring.position.set(-0.37, -0.18, 0);
  ring.castShadow = true;
  group.add(ring);

  // Center the group around origin
  group.position.set(-0.06, 0.05, 0);
  return group;
}

/**
 * Sculpted Defuse Kit with Cordura pouch, buckle strap, wire-cutter pliers,
 * diagnostic LCD module, and routed copper/insulated wires.
 */
export function createDefuseKit(mats) {
  const group = new THREE.Group();
  group.name = "DefuseKit";

  // Beveled Cordura pouch
  const pouchGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.46, 0.3, 0.03), {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  pouchGeo.translate(0, 0, -0.07);
  const pouch = new THREE.Mesh(pouchGeo, mats.corduraOlive);
  pouch.castShadow = true;
  group.add(pouch);

  // Retaining strap + metal buckle
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.19), mats.darkPolymer);
  strap.position.set(0.11, 0, 0);
  group.add(strap);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.2), mats.brushedSteel);
  buckle.position.set(0.11, -0.02, 0);
  group.add(buckle);

  // Diagnostic LCD module
  const modBox = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.06), mats.darkPolymer);
  modBox.position.set(0.1, 0.05, 0.1);
  group.add(modBox);

  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), mats.defuseLcdMat);
  lcd.position.set(0.1, 0.05, 0.132);
  group.add(lcd);

  // Heavy-duty wire cutter pliers
  for (const side of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.22, 6, 10), mats.accentOrange);
    handle.position.set(-0.11 + side * 0.03, -0.04, 0.1);
    handle.rotation.z = side * -0.22;
    group.add(handle);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 0.02), mats.brushedSteel);
    jaw.position.set(-0.11 - side * 0.015, 0.13, 0.1);
    jaw.rotation.z = side * 0.28;
    group.add(jaw);
  }

  // Routed diagnostic wires
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.06, 0.1),
    new THREE.Vector3(-0.04, 0.18, 0.06),
    new THREE.Vector3(0.08, 0.2, -0.02),
    new THREE.Vector3(0.14, 0.1, 0.06),
  ]);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 20, 0.008, 8, false), mats.wireBlue);
  group.add(wire);

  return group;
}

/**
 * Sculpted decorative Objective C4 collectible with strapped composite pack,
 * 12-button keypad, LCD screen, LED indicator, and routed wires.
 */
export function createC4Device(mats) {
  const group = new THREE.Group();
  group.name = "ObjectiveC4";

  const packGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.62, 0.34, 0.025), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  packGeo.translate(0, 0, -0.08);
  const pack = new THREE.Mesh(packGeo, mats.c4Tan);
  pack.castShadow = true;
  group.add(pack);

  // Dual nylon straps
  for (const sx of [-0.21, 0.21]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38, 0.2), mats.darkPolymer);
    strap.position.x = sx;
    group.add(strap);
  }

  // Control housing
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.27, 0.05), mats.gunmetal);
  housing.position.set(0, 0, 0.1);
  group.add(housing);

  // LCD display
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.075), mats.c4LcdMat);
  lcd.position.set(0, 0.075, 0.127);
  group.add(lcd);

  // 3x4 tactile keypad buttons
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.016), mats.brushedSteel);
      key.position.set(-0.075 + c * 0.05, -0.005 - r * 0.042, 0.128);
      group.add(key);
    }
  }

  // Status LED
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), mats.ledRed);
  led.position.set(0.11, 0.1, 0.126);
  group.add(led);

  // Routed wires
  const w1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.04, 0.1),
    new THREE.Vector3(-0.24, 0.14, 0.11),
    new THREE.Vector3(-0.26, 0.02, 0.05),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(w1, 16, 0.009, 8, false), mats.wireRed));

  const w2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.14, -0.04, 0.1),
    new THREE.Vector3(0.24, 0.1, 0.11),
    new THREE.Vector3(0.26, -0.04, 0.05),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(w2, 16, 0.009, 8, false), mats.wireYellow));

  return group;
}

/**
 * Sculpted Frag Grenade using LatheGeometry body, segmented grooves,
 * machined fuze collar, contoured spoon lever, and pull-ring.
 */
export function createFragGrenade(mats) {
  const group = new THREE.Group();
  group.name = "FragGrenade";

  const pts = [
    new THREE.Vector2(0.0, -0.24),
    new THREE.Vector2(0.11, -0.22),
    new THREE.Vector2(0.19, -0.11),
    new THREE.Vector2(0.21, 0.0),
    new THREE.Vector2(0.18, 0.12),
    new THREE.Vector2(0.09, 0.21),
    new THREE.Vector2(0.07, 0.24),
    new THREE.Vector2(0.0, 0.24),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mats.oliveCastIron);
  body.castShadow = true;
  group.add(body);

  // Horizontal fragmentation bands
  for (const y of [-0.11, 0, 0.11]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(y === 0 ? 0.212 : 0.188, 0.008, 8, 24), mats.darkPolymer);
    band.rotation.x = Math.PI / 2;
    band.position.y = y;
    group.add(band);
  }

  // Fuze assembly
  const fuze = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.1, 16), mats.gunmetal);
  fuze.position.y = 0.28;
  group.add(fuze);

  // Contoured spoon lever
  const spoonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 0.32, 0),
    new THREE.Vector3(0.13, 0.28, 0),
    new THREE.Vector3(0.22, 0.08, 0),
    new THREE.Vector3(0.2, -0.12, 0),
  ]);
  const spoonGeo = new THREE.TubeGeometry(spoonCurve, 20, 0.02, 8, false);
  spoonGeo.scale(1, 1, 1.8);
  group.add(new THREE.Mesh(spoonGeo, mats.brushedSteel));

  // Pull ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.009, 10, 24), mats.brushedSteel);
  ring.position.set(-0.085, 0.29, 0.03);
  ring.rotation.y = 0.4;
  group.add(ring);

  return group;
}

/**
 * Sculpted Service Medal with 8-pointed beveled star, recessed ring, and ribbon bar.
 */
export function createServiceMedal(mats) {
  const group = new THREE.Group();
  group.name = "ServiceMedal";

  const starShape = new THREE.Shape();
  const points = 8;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? 0.34 : 0.24;
    const a = (i / (points * 2)) * Math.PI * 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  starGeo.translate(0, 0, -0.016);
  const star = new THREE.Mesh(starGeo, mats.brassGold);
  star.castShadow = true;
  group.add(star);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 12, 32), mats.brushedSteel);
  ring.position.z = 0.024;
  group.add(ring);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 24), mats.accentOrange);
  core.rotation.x = Math.PI / 2;
  core.position.z = 0.015;
  group.add(core);

  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.028), mats.darkPolymer);
  ribbon.position.y = 0.41;
  group.add(ribbon);

  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.04), mats.brassGold);
  clasp.position.y = 0.31;
  group.add(clasp);

  return group;
}

export function createCollectibleItem(itemId, mats) {
  switch (itemId) {
    case "weapon-case":
      return createWeaponCase(mats);
    case "karambit":
      return createKarambit(mats);
    case "defuse-kit":
      return createDefuseKit(mats);
    case "c4-device":
      return createC4Device(mats);
    case "grenade":
      return createFragGrenade(mats);
    case "medal":
    default:
      return createServiceMedal(mats);
  }
}
