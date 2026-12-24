import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createNoise } from "./noise";

/**
 * Procedural, stylised brain drawn like a scientific figure: a smooth surface
 * with a neutral tone (darker in the folds) for the scene's lights to shade,
 * plus ink lines in the sulci. Nothing here is anatomical data.
 *
 * Local axes: +X anterior, +Y up, ±Z lateral. The cerebrum is two units long.
 *
 * Each hemisphere is a squashed ellipsoid whose surface is pushed outward by a
 * noise field everywhere except where the field crosses zero. Those zero crossings
 * become grooves, and tracing them with marching squares gives the sulcus lines,
 * so the ink sits exactly in the folds.
 */

const HALF_HEIGHT = 0.72;
const HALF_WIDTH = 0.56;
/** How far the flattened medial face extends, as a fraction of the lateral bulge. */
const MEDIAL = 0.35;
/** Half the width of the longitudinal fissure. */
const FISSURE = 0.022;

const FOLD_FREQUENCY = 3.7;
const FOLD_HEIGHT = 0.05;
const GROOVE_WIDTH = 0.3;
/** Lift lines just off the surface so they never z-fight with the fill. */
const LINE_LIFT = 0.01;

const SEGMENTS_U = 72;
const SEGMENTS_V = 96;

const TONE_SURFACE = new THREE.Color("#E9EDF2");
const TONE_GROOVE = new THREE.Color("#B9C4D2");

/** Implant site: dorsal surface of one hemisphere, just behind the midpoint. */
const SITE = { side: 1, u: Math.acos(0.08) / Math.PI, v: 74 / 360 } as const;

const smoothstep = THREE.MathUtils.smoothstep;

type Surface = (u: number, v: number, target: THREE.Vector3) => THREE.Vector3;

/** Smooth hemisphere before folds. u runs back to front, v around the long axis. */
function hemisphere(side: number): Surface {
  return (u, v, target) => {
    const theta = Math.PI * u;
    const x = -Math.cos(theta);
    const rho = Math.pow(Math.sin(theta), 0.82);
    const phi = 2 * Math.PI * v;
    const up = Math.sin(phi);
    const out = Math.cos(phi);

    const width = HALF_WIDTH * (1 - 0.1 * x);
    let y = rho * HALF_HEIGHT * (up >= 0 ? up : up * 0.72);
    const z =
      MEDIAL * HALF_WIDTH + rho * width * (out >= 0 ? out : out * MEDIAL);

    // Temporal lobe: the lower lateral surface hangs down below the mid-section.
    if (up < 0) {
      const along = Math.exp(-Math.pow((x - 0.12) / 0.42, 2));
      y -= rho * HALF_HEIGHT * 0.24 * along * -up * smoothstep(out, -0.2, 0.6);
    }

    return target.set(x, y, side * (FISSURE + z));
  };
}

function ellipsoid(center: THREE.Vector3, radii: THREE.Vector3): Surface {
  // Poles on the vertical axis, so constant-u rings are horizontal.
  return (u, v, target) => {
    const theta = Math.PI * u;
    const phi = 2 * Math.PI * v;
    const ring = Math.sin(theta);
    return target.set(
      center.x + radii.x * ring * Math.cos(phi),
      center.y - radii.y * Math.cos(theta),
      center.z + radii.z * ring * Math.sin(phi),
    );
  };
}

function tube(
  from: THREE.Vector3,
  to: THREE.Vector3,
  r0: number,
  r1: number,
): Surface {
  return (u, v, target) => {
    const phi = 2 * Math.PI * v;
    const radius = THREE.MathUtils.lerp(r0, r1, u);
    return target
      .lerpVectors(from, to, u)
      .add(
        new THREE.Vector3(radius * Math.cos(phi), 0, radius * Math.sin(phi)),
      );
  };
}

type Grid = {
  positions: Float32Array;
  segmentsU: number;
  segmentsV: number;
};

/** Samples a surface on a (segmentsU + 1) × segmentsV grid; v wraps around. */
function sample(surface: Surface, segmentsU: number, segmentsV: number): Grid {
  const positions = new Float32Array((segmentsU + 1) * segmentsV * 3);
  const point = new THREE.Vector3();
  for (let i = 0; i <= segmentsU; i++) {
    for (let j = 0; j < segmentsV; j++) {
      surface(i / segmentsU, j / segmentsV, point).toArray(
        positions,
        (i * segmentsV + j) * 3,
      );
    }
  }
  return { positions, segmentsU, segmentsV };
}

/**
 * Smooth mesh from a grid: each vertex's normal averages its neighbouring faces,
 * so the surface shades as continuous rather than faceted. `grooves` darkens
 * the folds.
 */
function shadedMesh(
  { positions, segmentsU, segmentsV }: Grid,
  grooves?: Float32Array,
) {
  const center = new THREE.Box3()
    .setFromArray(positions as unknown as number[])
    .getCenter(new THREE.Vector3());

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const centroid = new THREE.Vector3();
  const tone = new THREE.Color();

  const triangles: [number, number, number][] = [];
  for (let i = 0; i < segmentsU; i++) {
    for (let j = 0; j < segmentsV; j++) {
      const p00 = i * segmentsV + j;
      const p01 = i * segmentsV + ((j + 1) % segmentsV);
      const p10 = p00 + segmentsV;
      const p11 = p01 + segmentsV;
      triangles.push([p00, p10, p01], [p01, p10, p11]);
    }
  }

  // Wind every triangle outwards, whichever way the surface was parameterised,
  // and sum its area-weighted normal onto its corners.
  const normals = new Float32Array(positions.length);
  const faces: [number, number, number][] = [];
  for (const [i, j, k] of triangles) {
    a.fromArray(positions, i * 3);
    b.fromArray(positions, j * 3);
    c.fromArray(positions, k * 3);
    normal.subVectors(b, a).cross(centroid.subVectors(c, a));
    if (normal.lengthSq() < 1e-12) continue; // collapsed triangle at a pole

    centroid.copy(a).add(b).add(c).divideScalar(3).sub(center);
    const outward = normal.dot(centroid) >= 0;
    if (!outward) normal.negate();
    faces.push(outward ? [i, j, k] : [i, k, j]);

    for (const index of [i, j, k]) {
      normals[index * 3] += normal.x;
      normals[index * 3 + 1] += normal.y;
      normals[index * 3 + 2] += normal.z;
    }
  }

  const vertices: number[] = [];
  const vertexNormals: number[] = [];
  const colors: number[] = [];
  for (const face of faces) {
    for (const index of face) {
      normal.fromArray(normals, index * 3).normalize();
      tone.copy(TONE_SURFACE);
      if (grooves) tone.lerp(TONE_GROOVE, grooves[index] * 0.6);

      vertices.push(
        positions[index * 3],
        positions[index * 3 + 1],
        positions[index * 3 + 2],
      );
      vertexNormals.push(normal.x, normal.y, normal.z);
      colors.push(tone.r, tone.g, tone.b);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3),
  );
  geometry.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(vertexNormals, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

/** Marching squares over the grid: line segments where `field` crosses zero. */
function contourLines(
  { positions, segmentsU, segmentsV }: Grid,
  field: Float32Array,
) {
  const segments: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const crossings: THREE.Vector3[] = [];

  const cross = (p: number, q: number) => {
    const fp = field[p];
    const fq = field[q];
    if (fp > 0 === fq > 0) return;
    a.fromArray(positions, p * 3);
    b.fromArray(positions, q * 3);
    crossings.push(a.clone().lerp(b, fp / (fp - fq)));
  };

  // Skip the pinched rows at each pole, where cells collapse to slivers.
  for (let i = 1; i < segmentsU - 1; i++) {
    for (let j = 0; j < segmentsV; j++) {
      const p00 = i * segmentsV + j;
      const p01 = i * segmentsV + ((j + 1) % segmentsV);
      const p10 = p00 + segmentsV;
      const p11 = p01 + segmentsV;

      crossings.length = 0;
      cross(p00, p01);
      cross(p01, p11);
      cross(p11, p10);
      cross(p10, p00);

      for (let k = 0; k + 1 < crossings.length; k += 2) {
        segments.push(...crossings[k].toArray(), ...crossings[k + 1].toArray());
      }
    }
  }
  return segments;
}

/** Rings at constant u, as line segments. */
function ringLines({ positions, segmentsV }: Grid, rows: number[]) {
  const segments: number[] = [];
  for (const i of rows) {
    for (let j = 0; j < segmentsV; j++) {
      const p = (i * segmentsV + j) * 3;
      const q = (i * segmentsV + ((j + 1) % segmentsV)) * 3;
      segments.push(
        positions[p],
        positions[p + 1],
        positions[p + 2],
        positions[q],
        positions[q + 1],
        positions[q + 2],
      );
    }
  }
  return segments;
}

type Folded = { grid: Grid; field: Float32Array; grooves: Float32Array };

function foldedHemisphere(
  side: number,
  noise: ReturnType<typeof createNoise>,
): Folded {
  const grid = sample(hemisphere(side), SEGMENTS_U, SEGMENTS_V);
  const { positions } = grid;
  const count = positions.length / 3;
  const field = new Float32Array(count);
  const grooves = new Float32Array(count);

  const core = new THREE.Vector3(
    0,
    -0.05,
    side * (FISSURE + MEDIAL * HALF_WIDTH),
  );
  const p = new THREE.Vector3();
  const direction = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    p.fromArray(positions, i * 3);
    const f = FOLD_FREQUENCY;
    // A little domain warping turns round blobs into winding, gyrus-like bands.
    const wx = noise(p.x * 2.1 + 11, p.y * 2.1, p.z * 2.1) * 0.22;
    const wy = noise(p.x * 2.1, p.y * 2.1 + 23, p.z * 2.1) * 0.22;
    const value = noise(
      (p.x + wx) * f,
      (p.y + wy) * f * 1.15,
      p.z * f + side * 40,
    );

    const groove = 1 - smoothstep(Math.abs(value), 0, GROOVE_WIDTH);
    // Keep the flat medial face nearly smooth so the hemispheres never touch.
    const medial =
      0.2 + 0.8 * smoothstep(side * p.z, FISSURE + 0.1, FISSURE + 0.26);
    const lift = FOLD_HEIGHT * medial * (1 - groove);

    direction.copy(p).sub(core).normalize();
    p.addScaledVector(direction, lift + LINE_LIFT).toArray(positions, i * 3);

    field[i] = value;
    grooves[i] = groove;
  }

  return { grid, field, grooves };
}

/** Pull every vertex back by the line lift, so contours float just above the fill. */
function settle(folded: Folded, side: number) {
  const { positions } = folded.grid;
  const sunk = positions.slice();
  const core = new THREE.Vector3(
    0,
    -0.05,
    side * (FISSURE + MEDIAL * HALF_WIDTH),
  );
  const p = new THREE.Vector3();
  const direction = new THREE.Vector3();
  for (let i = 0; i < sunk.length / 3; i++) {
    p.fromArray(sunk, i * 3);
    direction.copy(p).sub(core).normalize();
    p.addScaledVector(direction, -LINE_LIFT).toArray(sunk, i * 3);
  }
  return { ...folded.grid, positions: sunk };
}

export type BrainModel = {
  fill: THREE.BufferGeometry;
  lines: THREE.BufferGeometry;
  /** Implant site on the cortical surface, and its outward normal, in local space. */
  site: THREE.Vector3;
  normal: THREE.Vector3;
  /** Centre of the whole brain in local space. */
  center: THREE.Vector3;
  dispose: () => void;
};

export function buildBrain(): BrainModel {
  const noise = createNoise(7);
  const fills: THREE.BufferGeometry[] = [];
  const segments: number[] = [];

  let site = new THREE.Vector3();
  let normal = new THREE.Vector3();

  for (const side of [1, -1]) {
    const folded = foldedHemisphere(side, noise);
    segments.push(...contourLines(folded.grid, folded.field));
    fills.push(shadedMesh(settle(folded, side), folded.grooves));

    if (side === SITE.side) {
      const surface = hemisphere(side);
      const step = 0.01;
      site = surface(SITE.u, SITE.v, new THREE.Vector3());
      const du = surface(SITE.u + step, SITE.v, new THREE.Vector3()).sub(site);
      const dv = surface(SITE.u, SITE.v + step, new THREE.Vector3()).sub(site);
      normal = du.cross(dv).normalize();
      if (normal.y < 0) normal.negate();
      site.addScaledVector(normal, FOLD_HEIGHT);
    }
  }

  // Cerebellum: tucked under the back of the cerebrum, drawn with horizontal folia.
  const cerebellum = sample(
    ellipsoid(
      new THREE.Vector3(-0.6, -0.5, 0),
      new THREE.Vector3(0.36, 0.27, 0.56),
    ),
    10,
    16,
  );
  fills.push(shadedMesh(cerebellum));
  segments.push(...ringLines(cerebellum, [2, 3, 4, 5, 6, 7, 8]));

  const stem = sample(
    tube(
      new THREE.Vector3(-0.3, -0.42, 0),
      new THREE.Vector3(-0.47, -1.04, 0),
      0.13,
      0.075,
    ),
    3,
    10,
  );
  fills.push(shadedMesh(stem));
  segments.push(...ringLines(stem, [1, 2]));

  const fill = mergeGeometries(fills)!;
  fills.forEach((geometry) => geometry.dispose());

  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", new THREE.Float32BufferAttribute(segments, 3));

  fill.computeBoundingBox();
  const center = fill.boundingBox!.getCenter(new THREE.Vector3());

  return {
    fill,
    lines,
    site,
    normal,
    center,
    dispose: () => {
      fill.dispose();
      lines.dispose();
    },
  };
}
