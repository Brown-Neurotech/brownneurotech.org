"use client";

import { Html, useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { emitGridPulse } from "@/components/ui/BackgroundRippleEffect";

const MODEL_URL = "/models/microelectrode-array.glb";

const COLORS = {
  shank: "#8DB9E8",
  substrate: "#DEEBFA",
  tip: "#144B9B",
  wire: "#6195CE",
  outline: "#346DAE",
  active: "#0755E9",
};

// Layer group names in the GLB, with their vertical offset in the exploded view.
// Offsets are symmetric around the assembled bounding-box center so the model stays centered.
// Shanks and collars are 12-sided, so thresholds below 30° outline every facet.
const LAYERS = [
  { name: "WireBundle", offset: -1.0, edgeThreshold: 0, outlineOpacity: 0, silhouette: false },
  { name: "BondPads", offset: -0.5, edgeThreshold: 15, outlineOpacity: 0.6, silhouette: false },
  { name: "Substrate", offset: 0, edgeThreshold: 30, outlineOpacity: 0.9, silhouette: false },
  { name: "Insulation", offset: 0.3, edgeThreshold: 35, outlineOpacity: 0.9, silhouette: false },
  { name: "ElectrodeShanks", offset: 0.6, edgeThreshold: 35, outlineOpacity: 0.9, silhouette: true },
  { name: "RecordingTips", offset: 1.0, edgeThreshold: 0, outlineOpacity: 0, silhouette: false },
] as const;

const SILHOUETTE_WIDTH = 0.012;
const GRID_SIZE = 10;
const ELECTRODE_COUNT = GRID_SIZE * GRID_SIZE;
const FILL = 0.92;
const PULSE_INTERVAL = 120; // ms between background waves

const SHANK_COLOR = new THREE.Color(COLORS.shank);
const TIP_COLOR = new THREE.Color(COLORS.tip);
const ACTIVE_COLOR = new THREE.Color(COLORS.active);

type Electrode = {
  channel: number;
  shankMaterial: THREE.MeshBasicMaterial;
  tipMaterial: THREE.MeshBasicMaterial;
  tip: THREE.Object3D | null;
};

type Layer = {
  group: THREE.Object3D;
  baseY: number;
  offset: number;
  corners: THREE.Vector3[];
};

type ElectrodeArrayProps = {
  exploded: boolean;
  selected: number | null;
  onSelect: (index: number | null) => void;
  reducedMotion: boolean;
};

function flatMaterial(color: string) {
  return new THREE.MeshBasicMaterial({
    color,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
}

function boxCorners(box: THREE.Box3) {
  const { min, max } = box;
  return [min.x, max.x].flatMap((x) =>
    [min.y, max.y].flatMap((y) =>
      [min.z, max.z].map((z) => new THREE.Vector3(x, y, z)),
    ),
  );
}

// Copy of the mesh pushed outward along smoothed normals; rendered back-face only,
// it reads as a contour line around the mesh.
function silhouetteGeometry(mesh: THREE.Mesh) {
  const source = new THREE.BufferGeometry();
  source.setAttribute("position", mesh.geometry.getAttribute("position"));
  source.setIndex(mesh.geometry.getIndex());

  const geometry = mergeVertices(source);
  geometry.computeVertexNormals();

  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  for (let i = 0; i < position.count; i++) {
    position.setXYZ(
      i,
      position.getX(i) + normal.getX(i) * SILHOUETTE_WIDTH,
      position.getY(i) + normal.getY(i) * SILHOUETTE_WIDTH,
      position.getZ(i) + normal.getZ(i) * SILHOUETTE_WIDTH,
    );
  }

  return geometry.applyMatrix4(mesh.matrix);
}

function gridIndex(name: string) {
  const match = name.match(/_(\d+)_(\d+)$/);
  return match ? Number(match[1]) * GRID_SIZE + Number(match[2]) : null;
}

function buildArray(scene: THREE.Object3D) {
  const model = scene.clone(true);
  model.updateMatrixWorld(true);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item);
    return item;
  };

  const substrateMaterial = track(flatMaterial(COLORS.substrate));
  const wireMaterial = track(flatMaterial(COLORS.wire));

  const electrodes: Electrode[] = Array.from({ length: ELECTRODE_COUNT }, (_, i) => ({
    channel: i + 1,
    shankMaterial: track(flatMaterial(COLORS.shank)),
    tipMaterial: track(flatMaterial(COLORS.tip)),
    tip: null,
  }));

  const layers: Layer[] = [];

  for (const { name, offset, edgeThreshold, outlineOpacity, silhouette } of LAYERS) {
    const group = model.getObjectByName(name);
    if (!group) continue;

    const edges: THREE.BufferGeometry[] = [];
    const contours: THREE.BufferGeometry[] = [];

    group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      const index = gridIndex(object.name);
      const electrode = index === null ? null : electrodes[index];

      if (electrode && (name === "ElectrodeShanks" || name === "Insulation")) {
        object.material = electrode.shankMaterial;
        object.userData.electrode = index;
      } else if (electrode && name === "RecordingTips") {
        object.material = electrode.tipMaterial;
        object.userData.electrode = index;
        electrode.tip = object;
      } else if (name === "Substrate") {
        object.material = substrateMaterial;
      } else {
        object.material = wireMaterial;
      }

      if (outlineOpacity > 0) {
        const edge = new THREE.EdgesGeometry(object.geometry, edgeThreshold);
        edge.applyMatrix4(object.matrix);
        edges.push(edge);
      }

      if (silhouette) contours.push(silhouetteGeometry(object));
    });

    if (contours.length > 0) {
      const merged = track(mergeGeometries(contours)!);
      contours.forEach((contour) => contour.dispose());

      const contour = new THREE.Mesh(
        merged,
        track(
          new THREE.MeshBasicMaterial({
            color: COLORS.outline,
            side: THREE.BackSide,
            toneMapped: false,
          }),
        ),
      );
      contour.raycast = () => {};
      group.add(contour);
    }

    if (edges.length > 0) {
      const merged = track(mergeGeometries(edges)!);
      edges.forEach((edge) => edge.dispose());

      const outline = new THREE.LineSegments(
        merged,
        track(
          new THREE.LineBasicMaterial({
            color: COLORS.outline,
            transparent: true,
            opacity: outlineOpacity,
            toneMapped: false,
          }),
        ),
      );
      outline.raycast = () => {};
      group.add(outline);
    }

    layers.push({
      group,
      baseY: group.position.y,
      offset,
      corners: boxCorners(new THREE.Box3().setFromObject(group)),
    });
  }

  return { model, electrodes, layers, dispose: () => disposables.forEach((d) => d.dispose()) };
}

export default function ElectrodeArray({
  exploded,
  selected,
  onSelect,
  reducedMotion,
}: ElectrodeArrayProps) {
  const { scene } = useGLTF(MODEL_URL);
  const array = useMemo(() => buildArray(scene), [scene]);
  const getThree = useThree((state) => state.get);

  const motion = useRef({
    hovered: null as number | null,
    lastPulse: 0,
    explode: 0,
    fitted: false,
    highlight: new Float32Array(ELECTRODE_COUNT),
    activity: new Float32Array(ELECTRODE_COUNT),
    nextSpike: new Float32Array(ELECTRODE_COUNT).fill(-1),
    point: new THREE.Vector3(),
  });
  const labelAnchor = useRef<THREE.Group>(null);

  useEffect(() => array.dispose, [array]);

  useFrame(({ camera, size, clock, gl }, delta) => {
    const { model, electrodes, layers } = array;
    const m = motion.current;
    const t = clock.getElapsedTime();
    const ease = (current: number, target: number, lambda: number) =>
      reducedMotion ? target : THREE.MathUtils.damp(current, target, lambda, delta);

    gl.domElement.style.cursor = m.hovered === null ? "grab" : "pointer";

    m.explode = ease(m.explode, exploded ? 1 : 0, 4);
    for (const layer of layers) {
      layer.group.position.setY(layer.baseY + layer.offset * m.explode);
    }

    for (let i = 0; i < ELECTRODE_COUNT; i++) {
      m.highlight[i] = ease(m.highlight[i], i === m.hovered || i === selected ? 1 : 0, 14);

      if (reducedMotion) {
        m.activity[i] = 0;
      } else {
        if (m.nextSpike[i] < 0) m.nextSpike[i] = t + Math.random() * 12;
        if (t >= m.nextSpike[i]) {
          m.activity[i] = 1;
          m.nextSpike[i] = t + 4 + Math.random() * 14;
        }
        m.activity[i] = THREE.MathUtils.damp(m.activity[i], 0, 2.5, delta);
      }

      const { shankMaterial, tipMaterial } = electrodes[i];
      shankMaterial.color
        .copy(SHANK_COLOR)
        .lerp(ACTIVE_COLOR, Math.max(m.highlight[i], m.activity[i] * 0.2));
      tipMaterial.color
        .copy(TIP_COLOR)
        .lerp(ACTIVE_COLOR, Math.max(m.highlight[i], m.activity[i] * 0.6));
    }

    const anchor = labelAnchor.current;
    const selectedTip = selected === null ? null : electrodes[selected].tip;
    if (anchor?.parent && selectedTip) {
      selectedTip.getWorldPosition(m.point);
      anchor.position.copy(anchor.parent.worldToLocal(m.point));
    }

    // Fit the orthographic zoom so every layer stays in frame at the current angle
    model.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    let halfWidth = 0;
    let halfHeight = 0;

    for (const layer of layers) {
      for (const corner of layer.corners) {
        m.point
          .copy(corner)
          .setY(corner.y + layer.offset * m.explode)
          .applyMatrix4(model.matrixWorld)
          .applyMatrix4(camera.matrixWorldInverse);
        halfWidth = Math.max(halfWidth, Math.abs(m.point.x));
        halfHeight = Math.max(halfHeight, Math.abs(m.point.y));
      }
    }

    const ortho = camera as THREE.OrthographicCamera;
    const fitZoom =
      Math.min(size.width / (2 * halfWidth), size.height / (2 * halfHeight)) * FILL;

    if (!m.fitted || reducedMotion) {
      ortho.zoom = fitZoom;
      m.fitted = true;
    } else {
      ortho.zoom = THREE.MathUtils.damp(ortho.zoom, fitZoom, fitZoom < ortho.zoom ? 10 : 3, delta);
    }
    ortho.updateProjectionMatrix();
  });

  // Waves travel outward from the array's on-screen center (the camera target)
  // through the hovered electrode.
  const pulseFrom = (event: ThreeEvent<PointerEvent>) => {
    const now = performance.now();
    if (now - motion.current.lastPulse < PULSE_INTERVAL) return;
    motion.current.lastPulse = now;

    const { clientX, clientY } = event.nativeEvent;
    const bounds = getThree().gl.domElement.getBoundingClientRect();
    const dx = clientX - (bounds.left + bounds.width / 2);
    const dy = clientY - (bounds.top + bounds.height / 2);
    emitGridPulse(clientX, clientY, dx || 1, dy);
  };

  const electrodeAt = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    const index = event.object.userData.electrode;
    return typeof index === "number" ? index : null;
  };

  return (
    <>
      <primitive
        object={array.model}
        onPointerMove={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation();
          const index = electrodeAt(event);
          if (index !== null && index !== motion.current.hovered) pulseFrom(event);
          motion.current.hovered = index;
        }}
        onPointerLeave={() => {
          motion.current.hovered = null;
        }}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          if (event.delta > 4) return;
          event.stopPropagation();
          const index = electrodeAt(event);
          onSelect(index === selected ? null : index);
        }}
      />

      <group ref={labelAnchor}>
        {selected !== null && (
          <Html zIndexRange={[10, 0]} pointerEvents="none">
            <div className="-translate-x-1/2 -translate-y-[calc(100%+14px)] whitespace-nowrap border border-[#346DAE] bg-white/90 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-[#144B9B]">
              Ch {String(selected + 1).padStart(3, "0")}
            </div>
          </Html>
        )}
      </group>
    </>
  );
}

useGLTF.preload(MODEL_URL);
