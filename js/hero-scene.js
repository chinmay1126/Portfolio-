import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";

const gltfLoader = new GLTFLoader();
const fbxLoader = new FBXLoader();
const texLoader = new THREE.TextureLoader();

const rawAssetCache = new Map();

function inspectAndPrepareMeshes(root) {
  let meshCount = 0;
  let vertexCount = 0;
  root.traverse((obj) => {
    if (obj.isMesh) {
      meshCount++;
      if (obj.geometry) {
        if (obj.geometry.attributes.position) {
          vertexCount += obj.geometry.attributes.position.count;
          obj.geometry.computeBoundingBox();
          obj.geometry.computeBoundingSphere();
        }
        if (!obj.geometry.attributes.uv1 && obj.geometry.attributes.uv) {
          obj.geometry.setAttribute("uv1", obj.geometry.attributes.uv);
        }
      }
      if (obj.isSkinnedMesh && obj.skeleton) {
        obj.skeleton.update();
      }
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false; // Prevent skinned/FBX bounds culling issues
    }
  });
  return { meshCount, vertexCount };
}

function loadTextureAsync(url, isColor = false) {
  return new Promise((resolve, reject) => {
    texLoader.load(
      url,
      (tex) => {
        tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        tex.flipY = true;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      reject
    );
  });
}

async function fetchRawAsset(itemId, onProgress) {
  if (rawAssetCache.has(itemId)) {
    return rawAssetCache.get(itemId);
  }

  if (itemId === "sas-agent") {
    const gltf = await new Promise((resolve, reject) => {
      gltfLoader.load(encodeURI("assets/models/agent/sas blue.glb"), resolve, onProgress, reject);
    });
    let idleClip = null;
    if (gltf.animations && gltf.animations.length > 0) {
      idleClip = gltf.animations.find((c) => /\b(idle|stand)\b/i.test(c.name)) || null;
    }
    const payload = { scene: gltf.scene, idleClip };
    rawAssetCache.set(itemId, payload);
    return payload;
  }

  if (itemId === "defuse-kit") {
    const gltf = await new Promise((resolve, reject) => {
      gltfLoader.load("assets/models/defuse-kit/DEFUSEKITS.glb", resolve, onProgress, reject);
    });
    const payload = { scene: gltf.scene };
    rawAssetCache.set(itemId, payload);
    return payload;
  }

  if (itemId === "c4-device") {
    const [fbx, colorMap, normalMap, roughMap, aoMap] = await Promise.all([
      new Promise((resolve, reject) => {
        fbxLoader.load("assets/models/c4/C4_bomb.fbx", resolve, onProgress, reject);
      }),
      loadTextureAsync("assets/models/c4/textures/c4_color_tga_75da6dec.png", true),
      loadTextureAsync("assets/models/c4/textures/c4_normal_tga_4e48d437.png", false),
      loadTextureAsync("assets/models/c4/textures/c4_rough_tga_53c5f087.png", false),
      loadTextureAsync("assets/models/c4/textures/c4_ao_tga_bb64a00d.png", false),
    ]);

    const c4Mat = new THREE.MeshStandardMaterial({
      map: colorMap,
      normalMap,
      roughnessMap: roughMap,
      aoMap,
      aoMapIntensity: 0.85,
      roughness: 0.85,
      metalness: 0.15,
      side: THREE.DoubleSide,
    });

    fbx.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = c4Mat;
      }
    });

    const payload = { scene: fbx };
    rawAssetCache.set(itemId, payload);
    return payload;
  }

  if (itemId === "karambit") {
    const [fbx, colorMap] = await Promise.all([
      new Promise((resolve, reject) => {
        fbxLoader.load("assets/models/karambit/Karambit.fbx", resolve, onProgress, reject);
      }),
      loadTextureAsync("assets/models/karambit/karambit.png", true),
    ]);

    const karambitMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      roughness: 0.32,
      metalness: 0.65,
      side: THREE.DoubleSide,
    });

    fbx.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = karambitMat;
      }
    });

    const payload = { scene: fbx };
    rawAssetCache.set(itemId, payload);
    return payload;
  }

  if (itemId === "coin") {
    const gltf = await new Promise((resolve, reject) => {
      gltfLoader.load("assets/models/coin/csgo-coin.glb", resolve, onProgress, reject);
    });
    const payload = { scene: gltf.scene };
    rawAssetCache.set(itemId, payload);
    return payload;
  }

  throw new Error(`Unknown 3D asset id: ${itemId}`);
}

/**
 * Load and normalize any of the 4 real 3D models into a centered wrapper
 * with targetMaxDim bounding size.
 */
export async function loadNormalizedModel(itemId, targetMaxDim = 1.5, onProgress) {
  const { scene: rawScene, idleClip } = await fetchRawAsset(itemId, onProgress);
  // For SAS agent, use original scene if not yet mounted elsewhere (SkinnedMesh clone needs SkeletonUtils;
  // for inspection modal, we can use rawScene directly if hero isn't using it or SkeletonUtils if needed)
  const root = itemId === "sas-agent" ? rawScene : rawScene.clone(true);

  const { meshCount, vertexCount } = inspectAndPrepareMeshes(root);

  const wrapper = new THREE.Group();
  wrapper.add(root);
  wrapper.updateMatrixWorld(true);

  const rawBox = new THREE.Box3().setFromObject(wrapper, true);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.0001);
  const scaleFactor = targetMaxDim / maxDim;
  wrapper.scale.setScalar(scaleFactor);
  wrapper.updateMatrixWorld(true);

  const normBox = new THREE.Box3().setFromObject(wrapper, true);
  const normSize = new THREE.Vector3();
  const normCenter = new THREE.Vector3();
  normBox.getSize(normSize);
  normBox.getCenter(normCenter);

  // Center at (0, 0, 0)
  wrapper.position.sub(normCenter);
  wrapper.updateMatrixWorld(true);

  return {
    model: wrapper,
    rawSize,
    normalizedSize: normSize,
    meshCount,
    vertexCount,
    idleClip: idleClip || null,
  };
}

/**
 * Initialize the Hero 3D Scene with the real SAS Blue tactical agent
 * standing upright, grounded on the platform, facing the visitor (+Z).
 */
export function initHeroScene({
  canvas,
  fallbackEl,
  loadingOverlay,
  loadingFill,
  loadingPct,
  resetBtn,
  toggleRotateBtn,
}) {
  if (!canvas) return null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    if (loadingOverlay) loadingOverlay.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.34;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 100);

  // Lighting
  scene.add(new THREE.HemisphereLight(0xeef4fa, 0x4b4338, 1.45));

  const sunKey = new THREE.DirectionalLight(0xffe9c8, 2.6);
  sunKey.position.set(2.5, 4.2, 3.8);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(1024, 1024);
  sunKey.shadow.camera.near = 0.5;
  sunKey.shadow.camera.far = 14;
  sunKey.shadow.camera.left = -2.2;
  sunKey.shadow.camera.right = 2.2;
  sunKey.shadow.camera.top = 2.6;
  sunKey.shadow.camera.bottom = -0.8;
  sunKey.shadow.bias = -0.0005;
  scene.add(sunKey);

  const rimLight = new THREE.DirectionalLight(0x7897aa, 1.35);
  rimLight.position.set(-2.8, 2.4, -2.4);
  scene.add(rimLight);

  const accentRim = new THREE.PointLight(0xd88936, 1.1, 6);
  accentRim.position.set(1.6, 1.1, -1.0);
  scene.add(accentRim);

  // Ground shadow catcher
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.45 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Tactical Pedestal
  const agentPivot = new THREE.Group();
  const initialYaw = 0.14; // Subtle front three-quarter angle facing visitor
  agentPivot.rotation.y = initialYaw;
  scene.add(agentPivot);

  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x262a2d,
    roughness: 0.82,
    metalness: 0.18,
  });
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.76, 0.06, 8), pedestalMat);
  pedestal.position.y = 0.03;
  pedestal.receiveShadow = true;
  agentPivot.add(pedestal);

  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.7, 0.011, 8, 48),
    new THREE.MeshStandardMaterial({ color: 0xd88936, roughness: 0.38, metalness: 0.55 })
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.062;
  agentPivot.add(rimRing);

  let agentHeight = 1.82;
  let mixer = null;
  let agentLoaded = false;

  // Priority-load SAS Blue agent
  loadNormalizedModel("sas-agent", 1.82, (xhr) => {
    if (xhr.lengthComputable && loadingFill && loadingPct) {
      const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
      loadingFill.style.width = `${pct}%`;
      loadingPct.textContent = `${pct}%`;
    }
  })
    .then(({ model, normalizedSize, idleClip }) => {
      // Ground feet cleanly on top of pedestal (y = 0.06)
      const box = new THREE.Box3().setFromObject(model, true);
      model.position.y += 0.06 - box.min.y;
      agentPivot.add(model);

      agentHeight = normalizedSize.y || 1.82;
      agentLoaded = true;

      if (idleClip) {
        mixer = new THREE.AnimationMixer(model);
        const action = mixer.clipAction(idleClip);
        action.play();
        if (prefersReducedMotion) {
          mixer.update(0.1);
          action.paused = true;
        }
      }

      if (loadingOverlay) loadingOverlay.hidden = true;
      updateLayout();
      camera.position.copy(defaultCamPos);
    })
    .catch((err) => {
      console.error("Failed to load SAS Blue agent:", err);
      if (loadingOverlay) loadingOverlay.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
    });

  let autoRotate = false;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetRotY = initialYaw;
  let targetPitch = 0;
  let pointerParallaxX = 0;
  let pointerParallaxY = 0;
  let isVisible = true;
  const defaultCamPos = new THREE.Vector3(0, 1.0, 4.1);

  const updateLayout = () => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    if (width === 0 || height === 0) return;

    camera.aspect = width / height;
    const fov = width < 768 ? 38 : 34;
    camera.fov = fov;
    const fovRad = THREE.MathUtils.degToRad(fov);
    // Generous framing factor (1.68) so head-to-boots are 100% visible with headroom
    const dist = ((agentHeight / 2) / Math.tan(fovRad / 2)) * 1.68;
    const camY = agentHeight * 0.52 + 0.08;
    defaultCamPos.set(0, camY, width < 768 ? dist * 1.06 : dist);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  updateLayout();
  camera.position.copy(defaultCamPos);
  const heroResizeObserver = new ResizeObserver(updateLayout);
  if (canvas.parentElement) heroResizeObserver.observe(canvas.parentElement);

  const onPointerDown = (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  };

  const onPointerMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerParallaxX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.14;
    pointerParallaxY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.06;

    if (!isDragging) return;
    targetRotY += (e.clientX - prevX) * 0.008;
    targetPitch = THREE.MathUtils.clamp(targetPitch + (e.clientY - prevY) * 0.003, -0.2, 0.2);
    prevX = e.clientX;
    prevY = e.clientY;
  };

  const onPointerUp = () => {
    isDragging = false;
  };

  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      targetRotY = initialYaw;
      targetPitch = 0;
    });
  }

  if (toggleRotateBtn) {
    toggleRotateBtn.textContent = "AUTO-ROTATE: OFF";
    toggleRotateBtn.setAttribute("aria-pressed", "false");
    toggleRotateBtn.addEventListener("click", () => {
      autoRotate = !autoRotate;
      toggleRotateBtn.textContent = `AUTO-ROTATE: ${autoRotate ? "ON" : "OFF"}`;
      toggleRotateBtn.setAttribute("aria-pressed", String(autoRotate));
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  observer.observe(canvas);

  const clock = new THREE.Clock();
  let rafId = 0;

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    if (!isVisible) return;

    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (mixer && !prefersReducedMotion) {
      mixer.update(delta);
    }

    if (autoRotate && !isDragging && !prefersReducedMotion) {
      targetRotY += 0.0018;
    } else if (agentLoaded && !isDragging && !prefersReducedMotion) {
      agentPivot.rotation.y +=
        (targetRotY + Math.sin(elapsed * 0.8) * 0.04 - agentPivot.rotation.y) * 0.08;
    } else {
      agentPivot.rotation.y += (targetRotY - agentPivot.rotation.y) * 0.08;
    }

    const desiredCamX = defaultCamPos.x + pointerParallaxX;
    const desiredCamY = defaultCamPos.y - pointerParallaxY + targetPitch * 0.8;
    camera.position.x += (desiredCamX - camera.position.x) * 0.06;
    camera.position.y += (desiredCamY - camera.position.y) * 0.06;
    camera.position.z += (defaultCamPos.z - camera.position.z) * 0.06;
    camera.lookAt(0, agentHeight * 0.52 + 0.06, 0);

    renderer.render(scene, camera);
  };

  animate();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      heroResizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.dispose();
    },
  };
}

/**
 * Reusable 3D Item Inspection Viewport with ResizeObserver and normalized framing
 * so every real GLB/FBX model fills ~65-75% of the viewport and is never clipped.
 */
export function createInspectViewport(canvas, loadingOverlay) {
  if (!canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 100);

  scene.add(new THREE.HemisphereLight(0xeef4f8, 0x2c2721, 1.4));
  const key = new THREE.DirectionalLight(0xffe7c2, 2.5);
  key.position.set(2.5, 3.5, 3.0);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x7897aa, 1.45);
  rim.position.set(-2.5, 1.6, -2.2);
  scene.add(rim);

  const warmFill = new THREE.PointLight(0xd88936, 0.9, 12);
  warmFill.position.set(1.2, -0.8, 1.8);
  scene.add(warmFill);

  const pivot = new THREE.Group();
  scene.add(pivot);

  let defaultRotX = 0.16;
  let defaultRotY = 0.45;
  let rotX = defaultRotX;
  let rotY = defaultRotY;
  let baseDistance = 3.2;
  let zoomFactor = 1.0;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let active = false;
  let rafId = 0;
  let loadToken = 0;

  const resize = () => {
    const parent = canvas.parentElement;
    const w = (parent && parent.clientWidth) || canvas.clientWidth || 640;
    const h = (parent && parent.clientHeight) || canvas.clientHeight || 480;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };

  const resizeObserver = new ResizeObserver(() => {
    if (active) resize();
  });
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging || !active) return;
    rotY += (e.clientX - prevX) * 0.01;
    rotX = THREE.MathUtils.clamp(rotX + (e.clientY - prevY) * 0.01, -1.25, 1.25);
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      zoomFactor = THREE.MathUtils.clamp(zoomFactor + e.deltaY * 0.0012, 0.65, 1.8);
    },
    { passive: false }
  );

  const renderLoop = () => {
    if (!active) return;
    rafId = requestAnimationFrame(renderLoop);
    pivot.rotation.x += (rotX - pivot.rotation.x) * 0.14;
    pivot.rotation.y += (rotY - pivot.rotation.y) * 0.14;

    const targetZ = baseDistance * zoomFactor;
    camera.position.set(0, 0, camera.position.z + (targetZ - camera.position.z) * 0.14);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };

  return {
    async setItem(itemId) {
      const token = ++loadToken;
      pivot.clear();
      if (loadingOverlay) loadingOverlay.hidden = false;
      resize();

      try {
        const { model, normalizedSize } = await loadNormalizedModel(itemId, 1.5);
        if (token !== loadToken) return;

        pivot.add(model);
        const maxDim = Math.max(normalizedSize.x, normalizedSize.y, normalizedSize.z, 0.5);
        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        baseDistance = ((maxDim / 2) / Math.tan(fovRad / 2)) * 1.48;
        zoomFactor = 1.0;

        defaultRotX = itemId === "sas-agent" ? 0.04 : itemId === "c4-device" ? 0.48 : itemId === "coin" ? 0.12 : 0.22;
        defaultRotY = itemId === "sas-agent" ? 0.14 : itemId === "coin" ? 0.32 : 0.48;
        rotX = defaultRotX;
        rotY = defaultRotY;
        pivot.rotation.set(rotX, rotY, 0);
        camera.position.set(0, 0, baseDistance);
        camera.lookAt(0, 0, 0);
        resize();
        renderer.render(scene, camera);
      } catch (err) {
        console.error(`Failed to load 3D model for ${itemId}:`, err);
      } finally {
        if (token === loadToken && loadingOverlay) {
          loadingOverlay.hidden = true;
        }
      }
    },
    resetCamera() {
      rotX = defaultRotX;
      rotY = defaultRotY;
      zoomFactor = 1.0;
    },
    start() {
      active = true;
      requestAnimationFrame(() => {
        resize();
        renderLoop();
      });
    },
    stop() {
      active = false;
      cancelAnimationFrame(rafId);
    },
  };
}
