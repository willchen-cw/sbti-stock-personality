import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// +Y up, +Z facing the viewer. The named pivots are shared with Godot.
const faces = [
  0x8495ae, 0x956ed5, 0xf0a342, 0x253656, 0x30aba7, 0xf7ad50, 0x60b67a, 0xb66c39, 0xffa32e, 0xc6e477, 0xad523d,
  0xb87546, 0x50a3db, 0xcd8455, 0xc28a59, 0xaa95ec,
];
const coats = [
  0x1b304d, 0x403060, 0x355183, 0x243756, 0x116563, 0x805235, 0x264f46, 0x704233, 0xa53722, 0x182f51, 0x65332e,
  0x1f4167, 0x20436a, 0x8f435a, 0x805e42, 0x47396c,
];
const ink = 0x142035,
  black = 0x181726,
  cream = 0xffedcc,
  white = 0xfff9e9,
  gold = 0xffc05a,
  red = 0xe04e43,
  green = 0x37905c;
export const angle = (i) => (i === 7 ? 0.4 : i === 12 ? -0.32 : i === 10 ? -0.14 : i % 2 ? 0.24 : -0.24);
const sides = [-1, 1];
const vec = (p) => new T.Vector3(...p);

export function figure(i) {
  const fur = faces[i - 1],
    coat = coats[i - 1],
    accent = [
      gold,
      0xa5a8ff,
      0xefdabe,
      red,
      0xc6d9b5,
      gold,
      0xe2b265,
      0x83aca4,
      0xffce6d,
      gold,
      red,
      0x80dcff,
      0x7dcaff,
      0xffb3ac,
      0x82d6a9,
      0xe9ccff,
    ][i - 1];
  const materials = new Map(),
    geometries = new Map();
  function group(parent, name, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent?.add(g);
    return g;
  }
  function part(g, c, geo, x, y, z, rz = 0) {
    if (!materials.has(c))
      materials.set(
        c,
        new T.MeshStandardMaterial({
          color: c,
          roughness: c === gold ? 0.26 : c === black ? 0.18 : 0.52,
          metalness: c === gold ? 0.68 : c === black ? 0.22 : 0.02,
        }),
      );
    const m = new T.Mesh(geo, materials.get(c));
    m.position.set(x, y, z);
    m.rotation.z = rz;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  }
  function ball(g, c, x, y, z, w, h = w, d = w, a = 0) {
    if (!geometries.has('ball')) geometries.set('ball', new T.SphereGeometry(1, 32, 22));
    const m = part(g, c, geometries.get('ball'), x, y, z, a);
    m.scale.set(w, h, d);
    return m;
  }
  function box(g, c, x, y, z, w, h, d, r = 0.035, a = 0) {
    const key = [w, h, d, r].join();
    if (!geometries.has(key)) geometries.set(key, new RoundedBoxGeometry(w, h, d, 3, r));
    return part(g, c, geometries.get(key), x, y, z, a);
  }
  function tube(g, c, r, ...points) {
    const curve = new T.CatmullRomCurve3(points.map(vec));
    return part(g, c, new T.TubeGeometry(curve, 16, r, 10), 0, 0, 0);
  }
  const rim = (g, c, x, y, z, r, t) => part(g, c, new T.TorusGeometry(r, t, 12, 52), x, y, z);
  const disk = (g, c, x, y, z, r, h) => {
    const m = part(g, c, new T.CylinderGeometry(r, r, h, 48), x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  function patch(g, c, points, z, thick = 0.03) {
    const shape = new T.Shape(points.map((p) => new T.Vector2(...p)));
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: thick,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    });
    geometry.normalizeNormals();
    return part(g, c, geometry, 0, 0, z);
  }
  function sculpt(g, c, profile, y, depth) {
    const spline = new T.SplineCurve(profile.map((p) => new T.Vector2(...p)));
    const m = part(g, c, new T.LatheGeometry(spline.getPoints(42), 56), 0, y, 0);
    m.scale.z = depth;
    return m;
  }
  const root = group(null, 'Figure'),
    body = group(root, 'Body'),
    head = group(body, 'Head', 0, 2.63, 0);
  const formal = [1, 3, 4, 8, 10, 13, 16].includes(i);
  for (const s of sides) {
    const leg = group(body, s < 0 ? 'Left' : 'Right', s * 0.269, 0.87, 0);
    box(leg, ink, 0, -0.36, 0, 0.435, 0.8, 0.47, 0.14);
    box(leg, black, 0, -0.74, 0.07, 0.477, 0.247, 0.709, 0.113);
    box(leg, 0x45352f, 0, -0.843, 0.075, 0.475, 0.064, 0.7, 0.03);
    for (let k = 0; k < 3; k++) box(leg, 0x586177, 0, -0.596, 0.209 + k * 0.042, 0.175, 0.018, 0.026);
  }
  sculpt(
    body,
    coat,
    [
      [0, 0],
      [0.48, 0.01],
      [0.591, 0.12],
      [0.558, 0.49],
      [0.602, 0.86],
      [0.54, 1.08],
      [0.313, 1.18],
      [0, 1.2],
    ],
    0.72,
    0.727,
  );
  patch(
    body,
    white,
    [
      [-0.27, 1.816],
      [0.27, 1.816],
      [0, 1.087],
    ],
    0.413,
  );
  patch(
    body,
    accent,
    [
      [0, 1.76],
      [-0.094, 1.414],
      [0, 1.213],
      [0.094, 1.414],
    ],
    0.462,
  );
  box(body, accent, 0, 1.687, 0.48, 0.14, 0.165, 0.068, 0.03, 0.76);
  for (const s of sides) {
    patch(
      body,
      coat,
      [
        [s * 0.22, 1.82],
        [s * 0.484, 1.66],
        [s * 0.324, 1.562],
        [s * 0.402, 1.48],
        [0, 1.05],
      ],
      0.44,
    );
    tube(
      body,
      formal ? 0x536887 : accent,
      0.009,
      [s * 0.382, 1.49, 0.484],
      [s * 0.211, 1.29, 0.485],
      [0, 1.053, 0.482],
    );
    for (let k = 0; k < 2; k++) ball(body, gold, s * 0.14, 0.908 + 0.151 * k, 0.423, 0.041, 0.041, 0.028);
    box(body, coat, s * 0.385, 0.98, 0.319, 0.226, 0.079, 0.063, 0.026, -s * 0.1).rotation.y = s * 0.55;
  }
  box(body, gold, -0.374, 1.404, 0.392, 0.182, 0.025, 0.044, 0.01, 0.09);
  if ([4, 9, 11, 15].includes(i)) {
    ball(body, accent, 0, 1.78, 0, 0.607, 0.155, 0.595);
    box(body, accent, -0.28, 1.52, 0.544, 0.226, 0.644, 0.102, 0.05, -0.166);
    for (let k = 0; k < 2; k++)
      box(body, cream, -0.312, 1.25 + 0.068 * k, 0.6, 0.218, 0.029, 0.014, 0.006, -0.166);
  }
  if (i === 7) {
    ball(body, 0x97703e, 0, 1.364, -0.33, 0.77, 0.757, 0.43);
    for (const s of sides)
      for (let j = 0; j < 3; j++) ball(body, 0x376e48, s * 0.283, 1.001 + j * 0.334, -0.61, 0.32, 0.227, 0.167);
  }
  const leek = i === 10;
  sculpt(
    head,
    fur,
    [
      [0, -0.81],
      [0.42, -0.78],
      [0.8, -0.64],
      [1, -0.303],
      [1.03, -0.06],
      [0.951, 0.334],
      [0.705, 0.65],
      [leek ? 0.472 : 0.4, 0.786],
      [0, 0.82],
    ],
    0,
    0.847,
  );
  if (leek)
    for (const s of [-1, 1, 0]) {
      const blade = group(head, 'Leaf' + (s + 1), s * 0.282, 0.597, -0.09);
      blade.rotation.z = -s * 0.43 - 0.12;
      blade.rotation.x = s * 0.18;
      const tone = s === 0 ? 0x77b535 : s === 1 ? 0x19825a : 0x48983a;
      const h = s === 0 ? 1.054 : 0.862;
      const leaf = sculpt(
        blade,
        tone,
        [
          [0, 0],
          [0.151, 0.05],
          [0.178, 0.41],
          [0.171, h - 0.09],
          [0.128, h - 0.015],
          [0, h],
        ],
        0,
        0.8,
      );
      const pos = leaf.geometry.attributes.position;
      for (let k = 0; k < pos.count; k++) pos.setX(k, pos.getX(k) + 0.155 * (pos.getY(k) / h) ** 3);
      leaf.geometry.computeVertexNormals();
      tube(blade, 0xbadd5c, 0.009, [0.004, 0.22, 0.138], [0.027, h * 0.53, 0.141], [0.096, h * 0.85, 0.138]);
    }
  const bird = [2, 4, 5].includes(i);
  for (const s of sides) {
    if ([1, 2].includes(i)) {
      const ear = group(head, 'Point' + (s + 1), s * 0.72, 0.68, -0.07);
      ear.rotation.z = -s * 0.36;
      sculpt(
        ear,
        fur,
        [
          [0, -0.27],
          [0.372, -0.2],
          [0.275, 0.1],
          [0.075, 0.457],
          [0, 0.49],
        ],
        0,
        0.65,
      );
      patch(
        ear,
        0xd68c85,
        [
          [-0.146, -0.082],
          [0, 0.299],
          [0.151, -0.082],
        ],
        0.149,
      );
    }
    if ([3, 6, 8, 9, 11, 12, 14, 15].includes(i)) {
      const ear = group(head, 'Ear' + (s + 1), s * 0.739, 0.61, -0.048);
      ear.rotation.z = -s * 0.656;
      const h = i === 14 ? 0.458 : 0.306;
      ball(ear, fur, 0, 0, 0, 0.276, h, 0.201);
      ball(ear, [6, 14, 3].includes(i) ? 0xf2a280 : 0x6a3425, 0, 0, 0.118, 0.169, h * 0.66, 0.104);
    }
    if (i === 3 || i === 11) {
      tube(head, cream, 0.099, [s * 0.453, 0.557, 0], [s * 0.651, 0.788, 0], [s * 0.635, 1.012, 0]);
      ball(head, cream, s * 0.635, 1.012, 0, 0.1, 0.082, 0.099);
    }
    if (i === 14) tube(head, 0x704234, 0.067, [s * 0.287, 0.686, 0], [s * 0.31, 1.077, 0], [s * 0.409, 1.187, 0]);
    if (bird || [1, 6, 9].includes(i))
      ball(head, i === 2 ? 0xdec4ff : cream, s * 0.345, -0.112, 0.537, 0.551, 0.535, 0.284, 0.3 * s);
    if ([5, 9, 14].includes(i))
      for (let k = 0; k < 3; k++)
        ball(
          head,
          i === 14 ? cream : 0x633725,
          s * (0.58 + 0.092 * k),
          0.39 - 0.095 * k,
          0.55 - 0.056 * k,
          0.06,
          0.045,
          0.034,
        );
    if (i === 13) ball(head, 0x3086bb, s * 0.917, -0.21, -0.027, 0.245, 0.363, 0.098, s * 0.51);
    if (i === 16) ball(head, 0xc9b5ff, s * 0.85, -0.377, 0, 0.302, 0.301, 0.379);
    const eye = group(head, 'Eye' + (s + 1), s * 0.381, -0.039, 0.815);
    eye.rotation.y = s * 0.27;
    if ([6, 15].includes(i)) tube(eye, ink, 0.032, [-0.132, 0, 0], [0, 0.063, 0.018], [0.132, 0, 0]);
    else {
      ball(eye, black, 0, 0, 0, 0.097, 0.124, 0.068);
      ball(eye, white, -0.028, 0.048, 0.056, 0.023);
    }
    const brow = leek ? 0x365e33 : 0x4b322e;
    const curve = i === 14 ? -0.101 : [6, 7, 8, 13, 15, 16].includes(i) ? -0.029 : 0.066;
    tube(
      eye,
      brow,
      0.031,
      [-s * 0.134, 0.18, -0.017],
      [0, 0.18 + curve * 0.65, -0.029],
      [s * 0.106, 0.18 + curve, -0.051],
    );
    if ([2, 7, 8, 10].includes(i)) {
      rim(head, i === 7 || leek ? gold : ink, s * 0.354, -0.035, 0.9, 0.326, 0.022);
      tube(head, gold, 0.021, [s * 0.675, 0.006, 0.91], [s * 0.933, 0.048, 0.37], [s * 1.001, 0.017, -0.045]);
    }
  }
  if ([2, 7, 8, 10].includes(i)) tube(head, gold, 0.021, [-0.044, 0, 0.907], [0, 0.022, 0.911], [0.044, 0, 0.907]);
  if ([5, 13].includes(i)) {
    ball(head, coat, 0, 0.634, 0, 0.834, 0.346, 0.766);
    ball(head, ink, 0, 0.473, 0.616, 0.788, 0.071, 0.47);
    disk(head, gold, 0, 0.669, 0.753, 0.091, 0.039);
  }
  if (bird) ball(head, gold, 0, -0.281, 0.826, 0.146, 0.115, 0.184);
  else if ([7, 10, 13, 16].includes(i)) {
    tube(head, ink, 0.022, [-0.098, -0.385, 0.808], [0.042, -0.394, 0.809], [0.171, -0.313, 0.825]);
  } else {
    ball(head, cream, 0, -0.338, 0.738, 0.341, 0.234, 0.203);
    if (i === 3 || i === 11) {
      ball(head, 0xeb947d, 0, -0.287, 0.887, 0.272, 0.152, 0.106);
      sides.forEach((s) => ball(head, 0x793635, s * 0.086, -0.286, 0.976, 0.027, 0.042, 0.028));
    } else {
      ball(head, black, 0, -0.269, 0.934, 0.111, 0.081, 0.07);
      for (const s of sides)
        tube(head, ink, 0.014, [0, -0.335, 0.943], [s * 0.06, -0.398, 0.935], [s * 0.123, -0.372, 0.925]);
      if (i === 8) box(head, white, 0, -0.456, 0.936, 0.145, 0.134, 0.046);
    }
  }
  const prop = group(body, 'Prop'),
    free = group(body, 'Free', -0.568, 1.642, 0);
  const left = i === 1 || i === 5 || i === 12;
  for (const s of sides) {
    const hand = group(s === -1 && !left ? free : prop, 'Grip' + (s + 1), s * 0.67, 1.183, 0.42);
    if (hand.parent === free) hand.position.sub(free.position);
    ball(body, coat, s * 0.527, 1.535, 0.067, 0.198, 0.202, 0.216);
    ball(body, coat, s * 0.59, 1.39, 0.219, 0.18, 0.365, 0.18).name = 'Arm' + (s + 1);
    ball(hand, white, 0, 0, -0.044, 0.163, 0.149, 0.148);
    ball(hand, gold, s * 0.145, 0, 0.014, 0.039);
    ball(hand, fur, 0, 0.011, 0.137, 0.169, 0.17, 0.166);
    ball(hand, fur, -s * 0.102, 0.099, 0.216, 0.085, 0.111, 0.084, -s * 0.4);
  }
  const target = group(prop, 'Accessory', 0.548, 1.27, 0.688);
  if (i === 10) {
    target.position.set(0.8, 1.526, 0.722);
    target.rotation.z = -0.212;
    target.rotation.y = -0.23;
    box(target, gold, 0, 0, 0, 0.514, 0.839, 0.128, 0.061);
    box(target, ink, 0, 0, 0.016, 0.493, 0.812, 0.149, 0.063);
    box(target, 0x324769, 0, 0, 0.091, 0.43, 0.715, 0.019);
    box(target, ink, 0, 0.312, 0.108, 0.132, 0.038, 0.02);
    for (let k = 0; k < 6; k++)
      box(
        target,
        k === 2 || k === 4 ? red : 0xaaff74,
        -0.17 + k * 0.066,
        -0.127 + Math.floor(k / 2) * 0.09,
        0.111,
        0.037,
        0.095,
        0.017,
      );
    tube(target, gold, 0.009, [-0.174, -0.238, 0.12], [0.011, -0.144, 0.12], [0.182, 0.146, 0.12]);
    ball(target, fur, 0.091, -0.314, 0.121, 0.156, 0.118, 0.071);
  } else if (i === 7) {
    target.position.x = 0.449;
    part(target, 0xc86636, new T.CylinderGeometry(0.241, 0.169, 0.316, 40), 0, 0, 0);
    rim(target, 0xf1a55b, 0, 0.154, 0, 0.217, 0.042).rotation.x = Math.PI / 2;
    const plant = group(target, 'Plant', 0, 0.142, 0);
    tube(plant, green, 0.023, [0, 0, 0], [0.006, 0.232, 0], [0.024, 0.449, 0]);
    for (const s of sides)
      ball(plant, s < 0 ? green : 0x95cb48, 0.157 * s, 0.298 + 0.051 * s, 0, 0.194, 0.086, 0.087, s * 0.56);
  } else if (i === 12) {
    target.position.set(0, 1.202, 0.693);
    box(target, ink, 0, 0, 0, 1.005, 0.766, 0.426, 0.076);
    box(target, 0x476db0, 0, 0, 0.212, 0.856, 0.659, 0.103, 0.053);
    rim(target, gold, 0, 0, 0.287, 0.185, 0.027);
    disk(target, gold, 0, 0, 0.296, 0.084, 0.071);
    for (let k = 0; k < 3; k++) box(target, gold, 0, 0, 0.332, 0.248, 0.039, 0.046, 0.02, (k * Math.PI) / 3);
    for (const s of sides) part(target, 0x86dffe, new T.DodecahedronGeometry(0.24), 0.539 * s, 0, 0.169);
  } else if ([1, 3, 6].includes(i)) {
    const radius = i === 6 ? 0.35 : 0.23;
    if (i === 1) target.position.x = -0.628;
    disk(target, i === 3 ? 0xa3dcfa : i === 6 ? 0xffba32 : white, 0, 0, 0, radius, 0.131);
    rim(target, gold, 0, 0, 0.064, radius, 0.034);
    if (i === 1) tube(target, ink, 0.018, [0, 0.15, 0.082], [0, 0, 0.082], [0.125, -0.045, 0.082]);
    if (i === 3) box(target, ink, 0, -0.395, 0, 0.09, 0.361, 0.123);
    if (i === 6) {
      for (const s of sides) box(target, gold, 0.071 * s, 0.094, 0.084, 0.042, 0.244, 0.039, 0.013, 0.63 * s);
      box(target, gold, 0, -0.086, 0.081, 0.054, 0.234, 0.038);
      for (let k = 0; k < 2; k++) box(target, gold, 0, -k * 0.089, 0.081, 0.269, 0.033, 0.039);
    }
  } else if (i === 15 || i === 13) {
    part(target, i === 15 ? 0x80bd9e : 0xd9ab6f, new T.CylinderGeometry(0.234, 0.18, 0.379, 40), 0, 0, 0);
    rim(target, cream, 0, 0.19, 0, 0.221, 0.022).rotation.x = Math.PI / 2;
    disk(target, 0x874128, 0, 0.184, 0, 0.217, 0.013).rotation.x = 0;
    if (i === 15) rim(target, 0x7dc19b, 0.224, 0, 0, 0.102, 0.036);
    else {
      tube(target, white, 0.024, [0, 0.174, 0], [0.094, 0.481, 0]);
      box(body, white, -0.199, 1.22, 0.53, 0.255, 0.313, 0.047);
      box(body, accent, -0.2, 1.27, 0.563, 0.19, 0.109, 0.02);
    }
  } else if (i === 4) {
    ball(target, 0x3886cd, 0, 0, 0, 0.347);
    for (let k = 0; k < 3; k++) rim(target, gold, 0, 0, 0, 0.352, 0.009).rotation.y = k * 1.047;
    ball(target, green, 0.118, 0.109, 0.277, 0.125, 0.132, 0.074);
    ball(target, green, -0.09, -0.127, 0.283, 0.091);
  } else if (i === 5) {
    target.position.x = 0;
    for (const s of sides) {
      disk(target, ink, 0.224 * s, 0, 0, 0.206, 0.46);
      disk(target, 0x5272a7, 0.224 * s, 0, 0.234, 0.158, 0.047);
      rim(target, gold, 0.224 * s, 0, 0.224, 0.177, 0.012);
    }
    box(target, ink, 0, 0, 0, 0.379, 0.09, 0.155);
  } else if (i === 9) {
    target.position.set(0.56, 1.067, 0.621);
    target.rotation.z = -0.52;
    ball(target, gold, 0, 0, 0, 0.239, 0.839, 0.118);
    ball(target, cream, 0, 0, 0.098, 0.063, 0.596, 0.029);
  } else if (i === 14) {
    target.position.set(0, 1.454, 0.614);
    ball(target, gold, 0, 0, 0, 0.201);
    rim(target, 0xc98b26, 0, 0, 0, 0.199, 0.021).rotation.x = Math.PI / 2;
  } else if (i === 11) {
    tube(target, ink, 0.039, [-0.005, -0.76, 0], [0.463, 1.3, 0]);
    ball(target, gold, 0.463, 1.3, 0, 0.071);
    box(target, red, 0.666, 1.055, 0, 0.532, 0.412, 0.051, 0.02, -0.23);
  } else {
    target.rotation.z = -0.19;
    box(target, ink, 0, 0, 0, 0.643, 0.817, 0.093);
    box(target, white, 0, 0, 0.053, 0.583, 0.74, 0.032);
    box(target, gold, 0, 0.342, 0.077, 0.242, 0.088, 0.042);
    for (let k = 0; k < 4; k++) {
      box(target, 0x8c9bbb, 0.061, 0.165 - k * 0.102, 0.084, 0.305, 0.022, 0.013);
      box(target, i === 16 ? gold : green, -0.169, 0.165 - k * 0.102, 0.095, 0.059, 0.058, 0.015, 0.009, 0.785);
    }
  }
  return root;
}
