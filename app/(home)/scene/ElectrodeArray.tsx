"use client";

import { Html, useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { emitGridPulse } from "@/components/NeuralBackground";
import { gsap, useGSAP } from "@/lib/gsap";
import { INTERACTIVE_FROM, type Stage } from "./stage";

const MODEL_URL = "/models/microelectrode-array.glb";

const COLORS = {
  shank: "#8DB9E8",
  substrate: "#DEEBFA",
  tip: "#144B9B",
  wire: "#6195CE",
  outline: "#346DAE",
  active: "#0755E9",
};

// Layer group names in the GLB, bottom to top, with their vertical offset in the
// exploded view. Offsets are wide enough that no layer overlaps the next, and are
// symmetric around the assembled bounding-box centre so the model stays centred.
// Shanks and collars are 12-sided, so thresholds below 30° outline every facet.
export const LAYERS = [
  {
    name: "WireBundle",
    label: "Wire bundle",
    offset: -2.75,
    edgeThreshold: 0,
    outlineOpacity: 0,
    silhouette: false,
  },
  {
    name: "BondPads",
    label: "Bond pads",
    offset: -1.75,
    edgeThreshold: 15,
    outlineOpacity: 0.4,
    silhouette: false,
  },
  {
    name: "Substrate",
    label: "Substrate",
    offset: -0.6,
    edgeThreshold: 30,
    outlineOpacity: 0.6,
    silhouette: false,
  },
  {
    name: "Insulation",
    label: "Insulation",
    offset: 0.3,
    edgeThreshold: 35,
    outlineOpacity: 0.5,
    silhouette: false,
  },
  {
    name: "ElectrodeShanks",
    label: "Electrode shanks",
    offset: 1.6,
    edgeThreshold: 35,
    outlineOpacity: 0.45,
    silhouette: true,
  },
  {
    name: "RecordingTips",
    label: "Recording tips",
    offset: 2.75,
    edgeThreshold: 0,
    outlineOpacity: 0,
    silhouette: false,
  },
] as const;

/** How much of the explode each layer waits before moving: outer layers lead. */
const EXPLODE_STAGGER = 0.5;
/** Widest a layer label is expected to be, in px, used to keep it on the canvas. */
const LABEL_ROOM = 190;

const SILHOUETTE_WIDTH = 0.012;
const GRID_SIZE = 10;
export const ELECTRODE_COUNT = GRID_SIZE * GRID_SIZE;
/** Share of the canvas's shorter side the fully exploded array may span. */
const FILL = 1.05;
const EXPLODE_DURATION = 1.8;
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
  name: string;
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
  /** Stops the simulated spiking. */
  still: boolean;
  /** Camera state shared with the rest of the scene (brain, zoom, pan). */
  stage: React.RefObject<Stage>;
  /** Called once the model has loaded and is in the scene. */
  onReady?: () => void;
  /**
   * Container of DOM labels laid over the canvas, one child per layer carrying
   * `data-layer="<name>"`. They are moved beside their layer in the exploded view.
   */
  labels?: React.RefObject<HTMLElement | null>;
};

/** Eased position of one layer within the explode, so layers peel apart in turn. */
function layerSpread(explode: number, index: number, count: number) {
  const centre = (count - 1) / 2;
  const wait = (1 - Math.abs(index - centre) / centre) * EXPLODE_STAGGER;
  return THREE.MathUtils.smootherstep(
    explode * (1 + EXPLODE_STAGGER) - wait,
    0,
    1,
  );
}

function placeLabel(
  element: HTMLElement,
  left: number,
  top: number,
  opacity: number,
) {
  element.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
  element.style.opacity = opacity.toFixed(3);
}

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

  const electrodes: Electrode[] = Array.from(
    { length: ELECTRODE_COUNT },
    (_, i) => ({
      channel: i + 1,
      shankMaterial: track(flatMaterial(COLORS.shank)),
      tipMaterial: track(flatMaterial(COLORS.tip)),
      tip: null,
    }),
  );

  const layers: Layer[] = [];

  for (const {
    name,
    offset,
    edgeThreshold,
    outlineOpacity,
    silhouette,
  } of LAYERS) {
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
      name,
      group,
      baseY: group.position.y,
      offset,
      corners: boxCorners(new THREE.Box3().setFromObject(group)),
    });
  }

  return {
    model,
    electrodes,
    layers,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

export default function ElectrodeArray({
  exploded,
  selected,
  onSelect,
  reducedMotion,
  still,
  stage,
  onReady,
  labels,
}: ElectrodeArrayProps) {
  const { scene } = useGLTF(MODEL_URL);
  const array = useMemo(() => buildArray(scene), [scene]);
  const getThree = useThree((state) => state.get);

  const motion = useRef({
    hovered: null as number | null,
    lastPulse: 0,
    explode: exploded ? 1 : 0,
    radius: 0,
    spread: new Float32Array(LAYERS.length),
    edge: new Float32Array(LAYERS.length * 3),
    highlight: new Float32Array(ELECTRODE_COUNT),
    activity: new Float32Array(ELECTRODE_COUNT),
    nextSpike: new Float32Array(ELECTRODE_COUNT).fill(-1),
    point: new THREE.Vector3(),
  });
  const labelAnchor = useRef<THREE.Group>(null);

  useEffect(() => array.dispose, [array]);

  const ready = useRef(onReady);
  useEffect(() => {
    ready.current?.();
  }, []);

  const interactive = () => stage.current.progress >= INTERACTIVE_FROM;

  useGSAP(
    () => {
      const target = exploded ? 1 : 0;
      if (reducedMotion) {
        motion.current.explode = target;
        return;
      }
      gsap.to(motion.current, {
        explode: target,
        duration: EXPLODE_DURATION,
        ease: "sine.inOut",
        overwrite: true,
      });
    },
    { dependencies: [exploded, reducedMotion] },
  );

  useFrame(({ camera, size, clock, gl }, delta) => {
    const { model, electrodes, layers } = array;
    const m = motion.current;
    const t = clock.getElapsedTime();
    const ease = (current: number, target: number, lambda: number) =>
      reducedMotion
        ? target
        : THREE.MathUtils.damp(current, target, lambda, delta);

    if (!interactive()) m.hovered = null;
    gl.domElement.style.cursor = m.hovered === null ? "grab" : "pointer";

    layers.forEach((layer, index) => {
      m.spread[index] = layerSpread(m.explode, index, layers.length);
      layer.group.position.setY(layer.baseY + layer.offset * m.spread[index]);
    });

    for (let i = 0; i < ELECTRODE_COUNT; i++) {
      m.highlight[i] = ease(
        m.highlight[i],
        i === m.hovered || i === selected ? 1 : 0,
        14,
      );

      if (still) {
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

    model.updateMatrixWorld(true);
    camera.updateMatrixWorld();

    // Fit to a sphere around the fully exploded array: it holds every layer at
    // any angle, so the scale never shifts between views or while rotating.
    if (m.radius === 0) {
      for (const layer of layers) {
        for (const corner of layer.corners) {
          m.point
            .copy(corner)
            .setY(corner.y + layer.offset)
            .applyMatrix4(model.matrixWorld)
            .sub(stage.current.shift);
          m.radius = Math.max(m.radius, m.point.length());
        }
      }
    }

    // Each layer's right edge and vertical extent on screen, for its label.
    layers.forEach((layer, index) => {
      // Per layer, in camera space: right-most x, and the lowest and highest y.
      let right = -Infinity;
      let low = Infinity;
      let high = -Infinity;

      for (const corner of layer.corners) {
        m.point
          .copy(corner)
          .setY(corner.y + layer.offset * m.spread[index])
          .applyMatrix4(model.matrixWorld)
          // The stage pans the whole scene; fit the array as if it were centred.
          .sub(stage.current.shift)
          .applyMatrix4(camera.matrixWorldInverse);
        right = Math.max(right, m.point.x);
        low = Math.min(low, m.point.y);
        high = Math.max(high, m.point.y);
      }

      m.edge.set([right, low, high], index * 3);
    });

    const ortho = camera as THREE.OrthographicCamera;
    const fit = (Math.min(size.width, size.height) / (2 * m.radius)) * FILL;
    ortho.zoom = fit * stage.current.zoom;
    ortho.updateProjectionMatrix();

    // Layer labels: beside each layer's right edge, fading in as the layers part.
    if (labels?.current) {
      const shown = interactive()
        ? THREE.MathUtils.smoothstep(m.explode, 0.55, 1)
        : 0;
      layers.forEach((layer, index) => {
        const element = labels.current?.querySelector<HTMLElement>(
          `[data-layer="${layer.name}"]`,
        );
        if (!element) return;
        const [right, low, high] = m.edge.subarray(index * 3, index * 3 + 3);
        const left = Math.min(
          size.width / 2 + right * ortho.zoom + 10,
          size.width - LABEL_ROOM,
        );
        const top = size.height / 2 - ((low + high) / 2) * ortho.zoom;
        placeLabel(element, left, top, shown);
      });
    }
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
          if (!interactive()) return;
          event.stopPropagation();
          const index = electrodeAt(event);
          if (index !== null && index !== motion.current.hovered)
            pulseFrom(event);
          motion.current.hovered = index;
        }}
        onPointerLeave={() => {
          motion.current.hovered = null;
        }}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          if (event.delta > 4 || !interactive()) return;
          event.stopPropagation();
          const index = electrodeAt(event);
          onSelect(index === selected ? null : index);
        }}
      />

      <group ref={labelAnchor}>
        {selected !== null && (
          <Html zIndexRange={[10, 0]} pointerEvents="none">
            <div className="-translate-x-1/2 -translate-y-[calc(100%+14px)] whitespace-nowrap border border-cobalt-mid bg-white/90 px-2 py-1 font-mono text-[11px] tracking-wider text-cobalt">
              Ch {String(selected + 1).padStart(3, "0")}
            </div>
          </Html>
        )}
      </group>
    </>
  );
}

useGLTF.preload(MODEL_URL);
