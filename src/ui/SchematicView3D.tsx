import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ItemIndex } from '../schematic';
import type { AssetSource } from '../assetSource';
import type { Schematic } from '../schematic';
import { buildMesh } from '../schematicMesh';
import { disposeMesh, meshObject, newRenderer } from '../schematicRender';

const EMPTY_ITEMS: ItemIndex = { byId: new Map(), list: [] };
const NO_REPLACE: Map<string, string> = new Map();

export interface SchematicView3DProps {
  schematic: Schematic;
  replace?: Map<string, string>;
  maxY?: number;
  textured?: boolean;
  source: AssetSource;
  items?: ItemIndex;
  className?: string;
  onFail?: (message: string) => void;
  onPick?: (pos: [number, number, number] | null) => void;
}

/** 3D-вид схемы — React-обёртка над движком рендеринга. three.js грузится лениво. */
export default function SchematicView3D({
  schematic,
  replace = NO_REPLACE,
  maxY,
  textured = false,
  source,
  items = EMPTY_ITEMS,
  className,
  onFail,
  onPick,
}: SchematicView3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = newRenderer();
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setError(`Объёмный вид недоступен: ${message}`);
      onFail?.(message);
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    Object.assign(renderer.domElement.style, { position: 'absolute', inset: '0', display: 'block' });
    wrap.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = false;
    controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    let mesh: THREE.Mesh | null = null;
    let cancelled = false;
    const render = () => renderer.render(scene, camera);
    controls.addEventListener('change', render);
    const resize = () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      render();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();
    const raycaster = new THREE.Raycaster();
    let pointerDown: { x: number; y: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      pointerDown = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const p = pointerDown;
      if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 4) return;
      pointerDown = null;
      if (!mesh) return;
      const r = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1),
        camera,
      );
      const hit = raycaster.intersectObject(mesh, false)[0];
      if (!hit) { onPick?.(null); return; }
      const pos = hit.point.clone();
      pos.addScaledVector(raycaster.ray.direction, 0.01);
      onPick?.([Math.floor(pos.x), Math.floor(pos.y), Math.floor(pos.z)]);
    };
    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointerup', onPointerUp);
    const build = async () => {
      if (cancelled) return;
      if (!source) {
        setError('Источник ассетов не задан: передайте source в SchematicView3D');
        onFail?.('Источник ассетов не задан');
        return;
      }
      try {
        const data = await buildMesh(schematic, replace, items, { maxY }, source);
        if (cancelled) return;
        if (mesh) {
          disposeMesh(mesh);
          scene.remove(mesh);
        }
        mesh = meshObject(data, textured);
        scene.add(mesh);
        render();
        setStats(`${data.blocks} блоков · ${data.faces} граней`);
        setError(null);
        // Камера на габариты
        const [sx, sy, sz] = data.size;
        const center = new THREE.Vector3(sx / 2, sy / 2, sz / 2);
        const r = Math.hypot(sx, sy, sz) / 2;
        controls.target.copy(center);
        camera.position.copy(center).add(new THREE.Vector3(1, 0.8, 1).normalize().multiplyScalar(r * 2.6 + 4));
        camera.lookAt(center);
        camera.updateProjectionMatrix();
        controls.update();
        render();
      } catch (e) {
        if (cancelled) return;
        const message = e instanceof Error ? e.message : String(e);
        setError(message);
        onFail?.(message);
      }
    };
    build();
    return () => {
      cancelled = true;
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointerup', onPointerUp);
      ro.disconnect();
      if (mesh) disposeMesh(mesh);
      controls.removeEventListener('change', render);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [schematic, replace, maxY, textured, source, items, onFail, onPick]);

  return (
    <div
      className={`mc-schematic-view3d ${className ?? ''}`}
      ref={wrapRef}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 400 }}
    >
      {error && <div style={{ position: 'relative', zIndex: 1, color: '#c00', padding: 8 }}>{error}</div>}
      {stats && !error && <div style={{ position: 'relative', zIndex: 1, fontSize: 12, color: '#666', pointerEvents: 'none' }}>{stats}</div>}
    </div>
  );
}
