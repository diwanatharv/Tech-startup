"use client";

import type { Container, PackResult, Placement } from "@packing-app/types";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { CanvasErrorBoundary } from "./canvas-error-boundary";
import { ThreeDFallback } from "./three-d-fallback";

export type ViewPreset = "iso" | "front" | "side" | "top" | "loader";
export type ToolMode = "orbit" | "measure";

export interface ViewerApi {
  setView: (v: ViewPreset) => void;
  screenshot: () => string | null;
  focusItem: (name: string | null) => void;
}

interface Props {
  result: PackResult | null;
  previewContainer: Container;
  maxZCm?: number | null;
  revealCount?: number | null;
  /** Name selected from manifest panel; highlights its boxes. */
  focusName?: string | null;
  /** When the user clicks a box, parent receives `{index, name}`. */
  onBoxPick?: (pick: { index: number; name: string } | null) => void;
  /** Measure mode: parent receives pairs of picked points in metres. */
  tool?: ToolMode;
  onMeasure?: (points: THREE.Vector3[]) => void;
}

const ITEM_COLORS = [
  "#56B4E9",
  "#009E73",
  "#F0E442",
  "#0072B2",
  "#D55E00",
  "#CC79A7",
  "#E69F00",
  "#8CD17D",
  "#B6992D",
  "#499894",
  "#A0CBE8",
  "#FF9D9A",
];

function nameColor(name: string, out: THREE.Color): THREE.Color {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return out.set(ITEM_COLORS[Math.abs(hash) % ITEM_COLORS.length]);
}

const ViewerCanvas = forwardRef<ViewerApi, Props>(function ViewerCanvas(
  { result, previewContainer, maxZCm, revealCount, focusName, onBoxPick, tool, onMeasure },
  ref,
) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const container = result?.container ?? previewContainer;
  const placements = result?.placements;
  const apiRef = useRef<ViewerApi | null>(null);
  const filterRef = useRef<
    ((mz: number | null | undefined, rv: number | null | undefined, focus: string | null | undefined) => void) | null
  >(null);
  const toolRef = useRef<ToolMode>("orbit");
  toolRef.current = tool ?? "orbit";

  useImperativeHandle(ref, () => ({
    setView: (v) => apiRef.current?.setView(v),
    screenshot: () => apiRef.current?.screenshot() ?? null,
    focusItem: (n) => apiRef.current?.focusItem(n),
  }));

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const items: Placement[] = placements ?? [];

    let needsRender = true;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
    } catch (err) {
      console.error("3D canvas error:", err);
      setFailed(true);
      return;
    }

    const width = mount.clientWidth || 1;
    const height = mount.clientHeight || 1;

    const l = container.l / 100;
    const h = container.h / 100;
    const w = container.w / 100;
    const target = new THREE.Vector3(l / 2, h / 2, w / 2);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#12161C");

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 200);

    const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x1a1f26, 0.9);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(l * 1.5, Math.max(h * 2.5, 6), w * 1.2);
    key.castShadow = true;
    const shadowSize = Math.max(l, w) * 1.2;
    key.shadow.camera.left = -shadowSize;
    key.shadow.camera.right = shadowSize;
    key.shadow.camera.top = shadowSize;
    key.shadow.camera.bottom = -shadowSize;
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = 50;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0005;
    scene.add(key);

    const floorPad = Math.max(l, w) * 2;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(floorPad, floorPad),
      new THREE.MeshStandardMaterial({ color: "#1B222B", roughness: 0.95 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(l / 2, 0, w / 2);
    floor.receiveShadow = true;
    scene.add(floor);
    const grid = new THREE.GridHelper(floorPad, floorPad * 10, "#2B3440", "#2B3440");
    grid.position.set(l / 2, 0.001, w / 2);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.6;
    scene.add(grid);

    const shellGeo = new THREE.BoxGeometry(l, h, w);
    const shellEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(shellGeo, 15),
      new THREE.LineBasicMaterial({ color: "#A9B2BE" }),
    );
    shellEdges.position.copy(target);
    scene.add(shellEdges);

    const wallMat = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      transparent: true,
      opacity: 0.05,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    const wall = new THREE.Mesh(shellGeo, wallMat);
    wall.position.copy(target);
    scene.add(wall);

    const doorTex = makeDoorTexture();
    const doorMat = new THREE.MeshBasicMaterial({
      map: doorTex,
      transparent: true,
      opacity: 0.9,
    });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.4), doorMat);
    door.rotation.y = -Math.PI / 2;
    door.position.set(-0.002, h * 0.52, w / 2);
    scene.add(door);

    // Item mesh.
    let boxMesh: THREE.InstancedMesh | null = null;
    const baseMatrices: THREE.Matrix4[] = [];
    const placementZs: number[] = [];
    const placementNames: string[] = [];
    const palette = new THREE.Color();
    const dimColor = new THREE.Color("#394250");
    if (items.length > 0) {
      const boxGeo = new THREE.BoxGeometry(1, 1, 1);
      const boxMat = new THREE.MeshStandardMaterial({
        roughness: 0.85,
        metalness: 0,
      });
      boxMesh = new THREE.InstancedMesh(boxGeo, boxMat, items.length);
      boxMesh.castShadow = true;
      boxMesh.receiveShadow = true;
      const m = new THREE.Matrix4();
      const t = new THREE.Vector3();
      const q = new THREE.Quaternion();
      const s = new THREE.Vector3();
      items.forEach((p: Placement, i) => {
        t.set((p.x + p.l / 2) / 100, (p.z + p.h / 2) / 100, (p.y + p.w / 2) / 100);
        s.set(p.l / 100, p.h / 100, p.w / 100);
        m.compose(t, q, s);
        baseMatrices.push(m.clone());
        placementZs.push(p.z);
        placementNames.push(p.item_name);
        boxMesh!.setMatrixAt(i, m);
        boxMesh!.setColorAt(i, nameColor(p.item_name, palette));
      });
      boxMesh.instanceMatrix.needsUpdate = true;
      if (boxMesh.instanceColor) boxMesh.instanceColor.needsUpdate = true;
      scene.add(boxMesh);
    }

    // Selection outline + dim lines group.
    const selectionGroup = new THREE.Group();
    scene.add(selectionGroup);
    let selectedIndex: number | null = null;
    const hoverIndex: number | null = null;

    const rebuildSelection = () => {
      selectionGroup.clear();
      const idx = selectedIndex ?? hoverIndex;
      if (idx == null || idx >= items.length) {
        needsRender = true;
        return;
      }
      const p = items[idx];
      const bx = (p.x + p.l / 2) / 100;
      const by = (p.z + p.h / 2) / 100;
      const bz = (p.y + p.w / 2) / 100;
      const sl = p.l / 100;
      const sh = p.h / 100;
      const sw = p.w / 100;

      // Outline.
      const boxGeo = new THREE.BoxGeometry(sl, sh, sw);
      const outline = new THREE.LineSegments(
        new THREE.EdgesGeometry(boxGeo),
        new THREE.LineBasicMaterial({ color: "#2F81F7" }),
      );
      outline.position.set(bx, by, bz);
      selectionGroup.add(outline);

      // Dimension lines along three axes with mono text labels.
      const off = 0.08;
      selectionGroup.add(
        dimLine(
          new THREE.Vector3(bx - sl / 2, 0, bz - sw / 2 - off),
          new THREE.Vector3(bx + sl / 2, 0, bz - sw / 2 - off),
          `${p.l.toFixed(0)} cm`,
        ),
      );
      selectionGroup.add(
        dimLine(
          new THREE.Vector3(bx + sl / 2 + off, 0, bz - sw / 2),
          new THREE.Vector3(bx + sl / 2 + off, 0, bz + sw / 2),
          `${p.w.toFixed(0)} cm`,
        ),
      );
      selectionGroup.add(
        dimLine(
          new THREE.Vector3(bx - sl / 2 - off, 0, bz + sw / 2 + off),
          new THREE.Vector3(bx - sl / 2 - off, sh, bz + sw / 2 + off),
          `${p.h.toFixed(0)} cm`,
        ),
      );
      needsRender = true;
    };

    const applyFilters = (
      maxZ: number | null | undefined,
      reveal: number | null | undefined,
      focus: string | null | undefined,
    ) => {
      if (!boxMesh) return;
      const m = new THREE.Matrix4();
      const z = new THREE.Vector3();
      const q = new THREE.Quaternion();
      const limit =
        reveal == null ? baseMatrices.length : Math.max(0, Math.min(reveal, baseMatrices.length));
      const hiddenPos = new THREE.Vector3(-999, -999, -999);
      const col = new THREE.Color();
      for (let i = 0; i < baseMatrices.length; i++) {
        const visible =
          i < limit && (maxZ == null || placementZs[i] <= maxZ);
        if (visible) {
          boxMesh.setMatrixAt(i, baseMatrices[i]);
          // Dim non-focused items when a focus name is active.
          if (focus && placementNames[i] !== focus) {
            boxMesh.setColorAt(i, dimColor);
          } else {
            boxMesh.setColorAt(i, nameColor(placementNames[i], col));
          }
        } else {
          z.set(0, 0, 0);
          q.identity();
          m.compose(hiddenPos, q, z);
          boxMesh.setMatrixAt(i, m);
        }
      }
      boxMesh.instanceMatrix.needsUpdate = true;
      if (boxMesh.instanceColor) boxMesh.instanceColor.needsUpdate = true;
      needsRender = true;
    };

    // Camera.
    const minDist = Math.max(l, w, h) * 0.6;
    const maxDist = Math.max(l, w, h) * 5;
    const spherical = new THREE.Spherical();

    function applyView(v: ViewPreset) {
      if (v === "loader") {
        camera.position.set(-l * 0.4, Math.min(1.6, h * 0.8), w / 2);
        camera.lookAt(new THREE.Vector3(l, h / 2, w / 2));
        spherical.setFromVector3(camera.position.clone().sub(target));
      } else if (v === "front") {
        camera.position.set(-l * 1.6, h / 2, w / 2);
        camera.lookAt(target);
        spherical.setFromVector3(camera.position.clone().sub(target));
      } else if (v === "side") {
        camera.position.set(l / 2, h / 2, -w * 2);
        camera.lookAt(target);
        spherical.setFromVector3(camera.position.clone().sub(target));
      } else if (v === "top") {
        camera.position.set(l / 2, Math.max(l, w) * 1.8, w / 2 + 0.001);
        camera.lookAt(target);
        spherical.setFromVector3(camera.position.clone().sub(target));
      } else {
        camera.position.set(l * 1.4, h * 1.8, w * 2.4);
        camera.lookAt(target);
        spherical.setFromVector3(camera.position.clone().sub(target));
      }
      needsRender = true;
    }
    applyView("iso");

    const el = renderer.domElement;
    let dragging = false;
    let didDrag = false;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const measurePoints: THREE.Vector3[] = [];

    const applyCamera = () => {
      spherical.radius = THREE.MathUtils.clamp(spherical.radius, minDist, maxDist);
      spherical.phi = THREE.MathUtils.clamp(spherical.phi, 0.1, Math.PI / 2 - 0.05);
      const pos = new THREE.Vector3().setFromSpherical(spherical).add(target);
      camera.position.copy(pos);
      camera.lookAt(target);
      needsRender = true;
    };

    function pickInstance(e: PointerEvent): { index: number; point: THREE.Vector3 } | null {
      if (!boxMesh) return null;
      const rect = el.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(boxMesh);
      if (hits.length === 0) return null;
      const hit = hits[0];
      const idx = hit.instanceId ?? -1;
      if (idx < 0) return null;
      return { index: idx, point: hit.point.clone() };
    }

    const onDown = (e: PointerEvent) => {
      dragging = true;
      didDrag = false;
      lastX = downX = e.clientX;
      lastY = downY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 6) didDrag = true;
      spherical.theta -= dx * 0.005;
      spherical.phi -= dy * 0.005;
      applyCamera();
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      el.releasePointerCapture(e.pointerId);
      if (didDrag) return;
      if (toolRef.current === "measure") {
        const picked = pickInstance(e);
        if (picked) {
          measurePoints.push(picked.point);
          if (measurePoints.length > 2) measurePoints.splice(0, measurePoints.length - 2);
          onMeasure?.(measurePoints.slice());
        }
        return;
      }
      const picked = pickInstance(e);
      if (picked) {
        selectedIndex = picked.index;
        rebuildSelection();
        onBoxPick?.({ index: picked.index, name: placementNames[picked.index] });
      } else {
        selectedIndex = null;
        rebuildSelection();
        onBoxPick?.(null);
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      spherical.radius *= 1 + e.deltaY * 0.001;
      applyCamera();
    };
    const onContextMenu = (e: MouseEvent) => e.preventDefault();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("contextmenu", onContextMenu);

    let frame = 0;
    const tick = () => {
      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }
      frame = requestAnimationFrame(tick);
    };
    tick();

    apiRef.current = {
      setView: (v) => applyView(v),
      screenshot: () => {
        needsRender = true;
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL("image/png");
      },
      focusItem: (n) => applyFilters(maxZCm, revealCount, n),
    };

    applyFilters(maxZCm, revealCount, focusName);
    filterRef.current = applyFilters;

    const onResize = () => {
      const w2 = mount.clientWidth || 1;
      const h2 = mount.clientHeight || 1;
      renderer.setSize(w2, h2);
      camera.aspect = w2 / h2;
      camera.updateProjectionMatrix();
      needsRender = true;
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("contextmenu", onContextMenu);
      renderer.dispose();
      shellGeo.dispose();
      wallMat.dispose();
      (shellEdges.material as THREE.Material).dispose();
      shellEdges.geometry.dispose();
      doorTex.dispose();
      doorMat.dispose();
      (floor.material as THREE.Material).dispose();
      floor.geometry.dispose();
      (grid.material as THREE.Material).dispose();
      grid.geometry.dispose();
      if (boxMesh) {
        boxMesh.geometry.dispose();
        (boxMesh.material as THREE.Material).dispose();
      }
      selectionGroup.clear();
      apiRef.current = null;
      filterRef.current = null;
      mount.removeChild(el);
    };
  }, [container, placements]);

  useEffect(() => {
    filterRef.current?.(maxZCm, revealCount, focusName);
  }, [maxZCm, revealCount, focusName]);

  if (failed) return <ThreeDFallback />;
  return <div ref={mountRef} className="h-full w-full bg-stage" />;
});

function dimLine(a: THREE.Vector3, b: THREE.Vector3, label: string): THREE.Group {
  const g = new THREE.Group();
  const geom = new THREE.BufferGeometry().setFromPoints([a, b]);
  const line = new THREE.Line(
    geom,
    new THREE.LineBasicMaterial({ color: "#E6EAF0" }),
  );
  g.add(line);
  // End ticks (short perpendicular segment).
  const dir = b.clone().sub(a).normalize();
  const perp = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(0.04);
  if (perp.length() < 0.001) perp.set(0.04, 0, 0);
  const tickGeom = new THREE.BufferGeometry().setFromPoints([
    a.clone().add(perp),
    a.clone().sub(perp),
    b.clone().add(perp),
    b.clone().sub(perp),
  ]);
  const ticks = new THREE.LineSegments(
    tickGeom,
    new THREE.LineBasicMaterial({ color: "#E6EAF0" }),
  );
  g.add(ticks);
  // Label as 3D sprite for readability.
  const tex = makeLabelTexture(label);
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }),
  );
  sprite.position.copy(a.clone().add(b).multiplyScalar(0.5));
  sprite.scale.set(0.45, 0.14, 1);
  g.add(sprite);
  return g;
}

function makeLabelTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 80;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#1B212A";
  roundRect(ctx, 4, 8, c.width - 8, c.height - 16, 8);
  ctx.fill();
  ctx.strokeStyle = "#323C49";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#E6EAF0";
  ctx.font = "bold 36px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, c.width / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function makeDoorTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(0,0,0,0)";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#E8590C";
  ctx.font = "bold 120px 'IBM Plex Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DOOR", c.width / 2, c.height / 2);
  ctx.fillStyle = "#A9B2BE";
  ctx.fillRect(40, 20, 8, 24);
  ctx.fillRect(40, 148, 8, 24);
  ctx.fillRect(c.width - 48, 20, 8, 24);
  ctx.fillRect(c.width - 48, 148, 8, 24);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const ContainerViewer = forwardRef<ViewerApi, Props>(function ContainerViewer(
  props,
  ref,
) {
  return (
    <div className="h-full w-full">
      <CanvasErrorBoundary fallback={<ThreeDFallback />}>
        <ViewerCanvas ref={ref} {...props} />
      </CanvasErrorBoundary>
    </div>
  );
});

export default ContainerViewer;
