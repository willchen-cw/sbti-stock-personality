// Offline orthographic toy renderer. Three.js provides geometry, sharp encodes the final sprites.
const T = require('three');
const sharp = require('sharp');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
let RoundedBoxGeometry;
let root, group;
const ink = '222139',
  navy = '263D70',
  gold = 'FFB42D',
  cream = 'FFF1CD',
  white = 'FFFDF4',
  pink = 'FF907C',
  leaf = '57BE4E';
const V = (...p) => new T.Vector3(...p);
function part(geometry, color, x, y, z, rz = 0) {
  const mesh = new T.Mesh(geometry, null);
  mesh.userData.color = parseInt(color, 16);
  mesh.position.set(x, y, z);
  mesh.rotation.z = rz;
  group.add(mesh);
  return mesh;
}
function ball(c, x, y, z, w, h = w, d = w, r = 0) {
  const m = part(new T.SphereGeometry(1, 48, 32), c, x, y, z, r);
  m.scale.set(w, h, d);
  return m;
}
function box(c, x, y, z, w, h, d, r = 0.06, a = 0) {
  return part(new RoundedBoxGeometry(w, h, d, 5, r), c, x, y, z, a);
}
function ring(c, x, y, z, r, t) {
  return part(new T.TorusGeometry(r, t, 16, 64), c, x, y, z);
}
function disk(c, x, y, z, r, d) {
  const m = part(new T.CylinderGeometry(r, r, d, 64), c, x, y, z);
  m.rotation.x = Math.PI / 2;
  return m;
}
function line(c, t, ...points) {
  const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
  part(new T.TubeGeometry(curve, 24, t, 12), c, 0, 0, 0);
  for (const p of [points[0], points.at(-1)]) ball(c, ...p, t);
}
function local(x, y, z, angle, fn) {
  const g = new T.Group(),
    parent = group;
  group.add(g);
  group = g;
  g.position.set(x, y, z);
  g.rotation.z = angle;
  fn();
  group = parent;
  return g;
}
const fur = [
  '889FBF',
  'AC82DF',
  'EDA03F',
  '253C64',
  '4EBAC1',
  'FFBC64',
  '80C97F',
  'BB7445',
  'FFA734',
  'D5F491',
  'B86540',
  'C8844B',
  '62BCEB',
  'D49663',
  'C88650',
  'AE9ADF',
];
const suits = [
  navy,
  '6A528F',
  '327AC3',
  navy,
  '1A878D',
  'D88732',
  'CB8E34',
  '833F33',
  'EA5426',
  navy,
  'BB3D31',
  '498BDA',
  '247AAE',
  'DC7B91',
  'F8D190',
  '7059AE',
];
function toy(i, t=0) {
  root = group = new T.Group();
  const reach=Math.sin(t*Math.PI), step=Math.sin(t*6*Math.PI)*reach;
  const rush=[1,9,10,13].includes(i)?step:0;
  const c = fur[i - 1],
    shirt = suits[i - 1],
    side = [-1, 1],
    finance = [1, 4, 10, 13].includes(i);
  // Feet, jacket, lapels and pockets
  for (const s of side) {
    ball(finance ? ink : c, s * 0.32, 0.19+Math.max(0,s*rush*.28), 0.1+s*rush*.29, 0.285, 0.19, 0.365,rush*.5);
    ball(finance ? navy : shirt, s * 0.3, 0.4, 0, 0.257, 0.27, 0.27);
  }
  ball(shirt, 0, 0.83, 0, 0.655, 0.74, 0.51);
  ball(finance ? white : cream, 0, 1.01, 0.449, 0.37, 0.471, 0.12);
  if (finance) {
    for (const s of side) {
      ball('36558E', s * 0.29, 0.94, 0.464, 0.134, 0.48, 0.075, -s * 0.38);
      box(white, s * 0.138, 1.23, 0.53, 0.235, 0.23, 0.08, 0.04, s * 0.55);
    }
    box(i === 13 ? '4A97E2' : gold, 0, 0.95, 0.555, 0.153, 0.45, 0.094, 0.035, -0.11);
    box(i === 13 ? '4A97E2' : gold, 0, 1.16, 0.59, 0.173, 0.16, 0.1, 0.043, 0.7);
  } else {
    for (const s of side) ball(shirt, 0.31 * s, 0.92, 0.416, 0.1, 0.41, 0.09, -s * 0.08);
  }
  for (const s of side) ball(gold, s * 0.22, 0.667, 0.496, 0.044);
  if (i === 7) ball('5C8349', 0, 0.88, -0.395, 0.742, 0.813, 0.42);
  const head = local(0, 2.035, 0, [10, 14, 2].includes(i) ? -0.055 : 0.018, () => {
    if (i !== 10) ball(c, 0, 0, 0, 1.015, 0.883, 0.824);
    if (i === 10) {
      ball('D5F789', 0, -0.044, 0.038, 1.024, 0.844, 0.846);
      for (const s of [-1, 1, 0]) {
        const a = s === 0 ? -0.14 : -s * 0.48;
        const m = box(
          s === 0 ? '6EC843' : s < 0 ? '4DB452' : '239B56',
          s * 0.394,
          0.955,
          s === 0 ? 0.035 : -0.05,
          0.323,
          s === 0 ? 1.034 : 0.841,
          0.277,
          0.125,
          a,
        );
        m.rotation.x = 0.04;
        line('8CDA55', 0.022, [s * 0.28, 0.807, 0.16], [s * 0.397, 0.99, 0.165], [s * 0.488, 1.18, 0.143]);
      }
    }
    for (const s of side) {
      if ([6, 8, 9, 12, 15, 3, 11, 14].includes(i)) {
        const y = i === 14 ? 0.49+reach*.27 : 0.646;
        const earTilt=i===14?.75-reach*.63:.75;
        ball(c, s * 0.766, y, -0.077, 0.28, i === 14 ? 0.404 : 0.31, 0.198, -s * earTilt);
        ball(
          [6, 14, 3].includes(i) ? pink : '85452D',
          s * 0.786,
          y + 0.031,
          0.061,
          0.156,
          i === 14 ? 0.28 : 0.172,
          0.078,
          -s * earTilt,
        );
      }
      if (i === 1 || i === 2) {
        const ear = part(new T.ConeGeometry(0.388, 0.77, 32), c, s * 0.71, 0.76, -0.063, -s * 0.39);
        ear.scale.z = 0.57;
        ball(pink, s * 0.757, 0.789, 0.044, 0.136, 0.26, 0.073, -s * 0.39);
      }
      if (i === 3 || i === 11)
        line(cream, 0.118, [s * 0.47, 0.61, 0], [s * 0.6, 0.866, 0.031], [s * 0.594, 1.014, 0.029]);
      if (i === 14) {
        line('764636', 0.071, [s * 0.39, 0.68, 0], [s * 0.421, 1.058, 0], [s * 0.528, 1.211, 0]);
        line('764636', 0.064, [s * 0.42, 1.01, 0], [s * 0.248, 1.138, 0]);
      }
      if ([1, 4, 5, 6, 9].includes(i)) ball(cream, s * 0.333, -0.132, 0.531, 0.54, 0.53, 0.263, s * 0.46);
      if (i === 2) ball('F3DBFC', s * 0.38, 0, 0.601, 0.45, 0.478, 0.245);
      if ([11, 8, 14, 9].includes(i))
        ball(i === 9 ? 'A35C27' : cream, s * 0.569, 0.402, 0.59, 0.087, 0.071, 0.047);
      if (i === 9) ball('A35C27', s * 0.748, 0.248, 0.488, 0.063);
    }
    if (i === 5 || i === 13) {
      ball(shirt, 0, 0.657, -0.02, 0.817, 0.367, 0.693);
      ball(i === 5 ? '134E72' : navy, 0, 0.5, 0.556, 0.851, 0.076, 0.457);
      ball(gold, 0, 0.743, 0.661, 0.093);
    }
    if (i === 16) {
      ball('E4DAFF', 0, -0.103, 0.326, 0.903, 0.731, 0.576);
      for (let k = -2; k <= 2; k++) ball(c, k * 0.381, -0.536, 0, 0.233, 0.284, 0.447);
    }
    if (i === 4 || i === 9) {
      ball('E24136', 0, -0.806, 0.013, 0.704, 0.184, 0.67);
      box('E34939', 0.435, -1.116, 0.596, 0.24, 0.595, 0.107, 0.052, 0.29);
    }
    const glasses = [2, 7, 8].includes(i);
    const z = i === 10 ? 0.847 : i === 16 ? 0.88 : i === 2 ? 0.84 : 0.786;
    for (const s of side) {
      const x = s * 0.367;
      if (i === 15 || i === 6 || (t>.71 && t<.83)) {
        line(ink, 0.035, [x - 0.095, -0.081, z], [x, -0.015, z + 0.02], [x + 0.095, -0.081, z]);
      } else {
        ball('211F2B', x, -0.052, z, 0.102, 0.145, 0.071);
        ball('FFFFFF', x - 0.029, 0.004, z + 0.065, 0.033);
        ball('EEE7FF', x + 0.03, -0.102, z + 0.062, 0.014);
      }
      if (![2, 6, 15].includes(i))
        ball(
          i === 10 ? '588737' : '523831',
          s * 0.39,
          0.194,
          z - 0.046,
          0.086,
          0.028,
          0.042,
          s * (i === 14 ? -0.38 : 0.27),
        );
      const bx = s * 0.593;
      ball(i === 10 ? 'FF9D76' : 'F99988', bx, -0.237, z - 0.108, 0.134, 0.07, 0.066, -s * 0.08).rotation.y =
        s * 0.56;
      if (glasses) ring(i === 7 ? 'EEA734' : '3E334A', x, -0.052, z + 0.062, 0.305, 0.031);
    }
    if (glasses) ball(gold, 0, -0.05, z + 0.06, 0.09, 0.027, 0.027);
    if ([1, 3, 6, 8, 9, 11, 12, 14, 15].includes(i)) {
      ball(cream, 0, -0.32, 0.769, 0.31, 0.211, 0.119);
      if (i === 3 || i === 11) {
        ball(pink, 0, -0.282, 0.852, 0.285, 0.166, 0.104);
        side.forEach((s) => ball('A74C39', s * 0.092, -0.266, 0.95, 0.032, 0.048, 0.023));
      } else {
        ball('3A2530', 0, -0.232, 0.89, 0.102, 0.068, 0.045);
        for (const s of side)
          line(ink, 0.015, [0, -0.286, 0.891], [s * 0.048, -0.347, 0.89], [s * 0.12, -0.327, 0.882]);
        if (i === 8) box(white, 0, -0.425, 0.888, 0.132, 0.142, 0.051, 0.022);
      }
    } else if ([2, 4, 5].includes(i)) {
      ball('FFAC24', 0, -0.264, 0.835, 0.13, 0.119, 0.139);
    } else if (i === 10 || i === 13) {
      ball('592735', 0, -0.297, z, 0.165, 0.142, 0.046);
      ball('FF7466', 0, -0.355, z + 0.033, 0.104, 0.055, 0.014);
    } else line(ink, 0.024, [-0.117, -0.273, z + 0.015], [0, -0.342, z + 0.012], [0.117, -0.273, z + 0.015]);
  });
  const swivel=[0,-.55,.14,.41,.32,.68,.16,.32,.28,.46,.64,.38,-.18,.36,.58,-.22,.4][i];
  head.rotation.y = (i === 10 ? -0.04 : 0.02) + swivel*(i===5||i===14?Math.sin(2*Math.PI*t):reach);
  head.rotation.x=reach*([5,9,11,14].includes(i)?-.14:.28);
  head.rotation.z+=.12*step;
  head.position.y+=.06*reach;
  const hands=[];
  for (const s of side) {
    const up = (i === 10 && s === 1) || (i === 1 && s === -1);
    ball(shirt, s * 0.61, 0.976, 0.121, 0.201, 0.351, 0.226, up ? -s * 0.97 : s * 0.46);
    if (i !== 10 || s > 0)
      hands.push(ball(
        i === 12 ? '9CE1FF' : c,
        s * (up ? 0.863 : 0.659),
        up ? 1.13 : 0.751,
        up ? 0.456 : 0.464,
        0.199,
        0.209,
        0.197,
      ));
  }
  const startProps=root.children.length;
  const prop = (f, x = 0.49, y = 0.812, r = -0.16) => local(x, y, 0.671, r, f);
  if (i === 10) {
    prop(
      () => {
        box('273663', 0, 0, 0, 0.427, 0.678, 0.113, 0.054);
        box('50699A', 0, 0, 0.056, 0.391, 0.642, 0.032, 0.043);
        box(navy, -0.087, 0.205, 0.084, 0.174, 0.16, 0.031, 0.035);
        ball(ink, -0.11, 0.208, 0.113, 0.047);
        ball(white, -0.118, 0.22, 0.152, 0.012);
        line(
          'BFFD8F',
          0.021,
          [-0.113, -0.158, 0.08],
          [-0.045, -0.061, 0.08],
          [0.016, -0.097, 0.08],
          [0.129, 0.019, 0.08],
        );
        ball('DEF88C', 0.172, -0.157, 0.114, 0.085, 0.142, 0.075);
      },
      0.994,
      1.329,
      -0.276,
    ).rotation.y = -0.33;
    ball('D7FA88', -0.63, 0.82, 0.423, 0.199);
  } else if (i === 7) {
    prop(
      () => {
        part(new T.CylinderGeometry(0.236, 0.169, 0.294, 32), 'DA7841', 0, 0, 0);
        disk('FC9454', 0, 0.136, 0, 0.265, 0.07).rotation.x = 0;
        line(leaf, 0.034, [0, 0.16, 0], [0, 0.438, 0]);
        for (const s of side) ball(s > 0 ? '80D53B' : leaf, s * 0.137, 0.415, 0, 0.182, 0.086, 0.073, s * 0.517);
      },
      0.39,
      0.691,
      -0.124,
    );
  } else if (i === 12) {
    prop(
      () => {
        box('294778', 0, 0, 0, 0.86, 0.663, 0.368, 0.085);
        box('5379AD', 0, 0, 0.184, 0.724, 0.541, 0.09, 0.062);
        ring(gold, 0, 0, 0.247, 0.153, 0.038);
        disk(gold, 0, 0, 0.256, 0.099, 0.079);
        for (const s of side) part(new T.DodecahedronGeometry(0.208), '8EDBFF', s * 0.479, -0.071, 0.13);
      },
      0,
      0.686,
      0.07,
    );
  } else if (i === 6 || i === 1 || i === 3) {
    prop(
      () => {
        const clock = i === 1,
          glass = i === 3;
        const R = clock ? 0.214 : glass ? 0.244 : 0.337;
        if (glass) box('673C2C', 0, -0.36, 0, 0.09, 0.327, 0.109, 0.045);
        disk(glass ? 'B4E3F7' : clock ? white : 'FFB227', 0, 0, 0, R, 0.116);
        ring(gold, 0, 0, 0.055, R, 0.031);
        if (clock) line(ink, 0.019, [0.012, 0.134, 0.08], [0, 0, 0.081], [0.087, -0.012, 0.082]);
        else if (!glass) ball('FFDB5B', 0, 0, 0.063, 0.148, 0.212, 0.03);
      },
      i === 1 ? -0.796 : 0.487,
      i === 1 ? 1.113 : 0.805,
      -0.456,
    );
  } else if (i === 15 || i === 13) {
    prop(
      () => {
        part(new T.CylinderGeometry(0.236, 0.185, 0.337, 32), i === 15 ? '87C7A5' : 'F4B573', 0, 0, 0);
        disk('8D4C28', 0, 0.171, 0, 0.213, 0.018).rotation.x = 0;
        if (i === 15) ring('85C99D', 0.237, 0, 0, 0.096, 0.029);
        else line('FFF1CD', 0.031, [0, 0.165, 0], [0.092, 0.477, 0]);
      },
      0.324,
      0.78,
      -0.058,
    );
  } else if (i === 4) {
    ball('479CE5', 0.413, 0.786, 0.661, 0.326);
    ball(leaf, 0.484, 0.907, 0.92, 0.132, 0.119, 0.068);
    ball(leaf, 0.319, 0.662, 0.94, 0.097);
  } else if (i === 5) {
    for (const s of side) {
      disk(navy, s * 0.173, 0.906, 0.686, 0.177, 0.346);
      disk('5F98C7', s * 0.173, 0.906, 0.861, 0.129, 0.045);
    }
  } else if (i === 9) {
    ball('FFBD49', 0.64, 0.76, 0.68, 0.227, 0.67, 0.098, -0.55);
    ball(cream, 0.64, 0.76, 0.767, 0.046, 0.527, 0.016, -0.55);
  } else if (i === 14) {
    ball(gold, 0, 0.891, 0.622, 0.181);
    ring('FC9235', 0, 0.877, 0.622, 0.177, 0.028).rotation.x = Math.PI / 2;
  } else if (i === 11) {
    line('743926', 0.038, [0.787, 0.294, 0.544], [1.184, 1.877, 0.511]);
    box('FD533E', 1.366, 1.671, 0.527, 0.46, 0.331, 0.057, 0.024, -0.24);
  } else {
    prop(() => {
      box(i === 2 ? '9161AB' : navy, 0, 0, 0, 0.645, 0.704, 0.12, 0.036);
      box(white, 0, 0, 0.067, 0.567, 0.631, 0.024, 0.017);
      for (let k = -1; k <= 1; k++) box('9FACC8', 0.049, k * 0.13, 0.095, 0.348, 0.033, 0.016, 0.007);
      ball(gold, -0.149, 0.185, 0.104, 0.074);
    });
  }
  if(t){
    const props=new T.Group();
    props.position.set(i===1?-.8:i===5||i===12?0:.48,.85,.65);
    root.add(props);
    for(const m of root.children.slice(startProps,-1)){
      if(i===10&&m.isMesh)continue;
      m.position.sub(props.position);
      props.add(m);
    }
    const [dx,dy,dz,tilt]=[
      [],[.32,.22,.45,.61],[-.14,.42,.32,.28],[-.27,1.1,.57,.46],
      [-.28,.4,.35,-.8],[0,1.08,.57,0],[-.44,.34,.35,.47],
      [-.35,.32,.19,.16],[.35,.46,.14,-.36],[-.51,-.65,-.2,-1.11],
      [.25,.34,.1,.22],[-.19,.31,.13,.24], [0,.37,.26,-.08],
      [.21,.33,.23,-.24],[.18,0,.12,.46],[-.35,.71,.44,.22],[-.14,.54,.32,.23]
    ][i];
    props.position.addScaledVector(V(dx,dy,dz),reach);
    props.rotation.z=tilt*reach+(i===14?.5*step:0);
    if(i===6||i===4)props.rotation.y=t*2*Math.PI;
    if(i===7)props.children.slice(2).forEach(m=>{m.scale.multiplyScalar(1+.37*reach);m.position.y+=.11*reach});
    if(i===12)props.children.slice(-2).forEach(m=>m.scale.setScalar(1+.47*reach));
    if(i===2||i===16)props.scale.x+=.39*reach;
    for(const hand of hands){
      const s=Math.sign(hand.position.x);
      if((s===1&&i!==1)||(s===-1&&[1,4,5,6,12].includes(i))){
        hand.position.addScaledVector(V(dx*.5,dy*.62,dz+.19),reach);
      }else if(i===8||i===13||i===2){
        hand.position.addScaledVector(V(-.38,.96,.29),reach);
      }else hand.position.y+=rush*s*.22;
    }
  }
  return root;
}

// Rasterize position and smooth normals once, then sample neighboring depths for soft occlusion.
async function draw(model, yaw, size, path) {
  const n = size * 2,
    scale = n / 4.08,
    count = n * n;
  const Z = new Float32Array(count).fill(-1e4),
    X = new Float32Array(count),
    Y = new Float32Array(count),
    C = new Int32Array(count);
  model.rotation.set(0.094, yaw, 0, 'XYZ');
  model.updateMatrixWorld(true);
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const geo = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    const p = geo.attributes.position.array,
      normal = geo.attributes.normal.array;
    const idx = geo.index?.array || Array.from({ length: p.length / 3 }, (_, i) => i);
    for (let k = 0; k < p.length; k += 3) {
      p[k] = n / 2 + p[k] * scale;
      p[k + 1] = n * 0.936 - p[k + 1] * scale;
      p[k + 2] *= scale;
    }
    for (let k = 0; k < idx.length; k += 3) {
      const a = idx[k] * 3,
        b = idx[k + 1] * 3,
        c = idx[k + 2] * 3;
      const x0 = p[a],
        y0 = p[a + 1],
        bx = p[b] - x0,
        by = p[b + 1] - y0,
        cx = p[c] - x0,
        cy = p[c + 1] - y0;
      const det = bx * cy - by * cx;
      if (det >= 0) continue;
      const xl = Math.max(0, Math.ceil(Math.min(x0, p[b], p[c]))),
        xr = Math.min(n - 1, Math.max(x0, p[b], p[c]));
      const yl = Math.max(0, Math.ceil(Math.min(y0, p[b + 1], p[c + 1]))),
        yr = Math.min(n - 1, Math.max(y0, p[b + 1], p[c + 1]));
      for (let y = yl; y <= yr; y++)
        for (let x = xl; x <= xr; x++) {
          const u = ((x - x0) * cy - (y - y0) * cx) / det,
            v = ((y - y0) * bx - (x - x0) * by) / det,
            r = 1 - u - v;
          if (u < 0 || v < 0 || r < 0) continue;
          const j = y * n + x,
            z = r * p[a + 2] + u * p[b + 2] + v * p[c + 2];
          if (z <= Z[j]) continue;
          Z[j] = z;
          X[j] = r * normal[a] + u * normal[b] + v * normal[c];
          Y[j] = r * normal[a + 1] + u * normal[b + 1] + v * normal[c + 1];
          C[j] = mesh.userData.color;
        }
    }
  });
  const buf = Buffer.alloc(count * 4);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const radius = n * 0.129;
  for (let j = 0; j < count; j++) {
    if (!C[j]) continue;
    const x = X[j],
      y = Y[j],
      z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
    let ao = 0,
      angle = ((j * 16807) % 137) * 0.055;
    for (let k = 1; k <= 36; k++) {
      angle += 2.39996;
      const d = 1 + radius * (k / 36) ** 2;
      const dx = Math.round(Math.cos(angle) * d),
        dy = Math.round(Math.sin(angle) * d);
      const dz = Z[j + dy * n + dx] - Z[j];
      if (Math.abs(dz) < radius) {
        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        ao += Math.max(0, (dx * x - dy * y + dz * z) / len - 0.045) * (1 - len / radius);
      }
    }
    const c = C[j],
      light = -x * 0.42 + y * 0.699 + z * 0.57;
    const spec = 35 * Math.pow(Math.max(0, -0.273 * x + 0.41 * y + 0.869 * z), 18) + 29 * (1 - z) ** 3;
    const shade = (0.83 + 0.21 * light + 0.043 * y) * (1 - ao * 0.053);
    const add = spec + Math.max(0, light) * 10;
    buf[j * 4] = clamp((c >> 16) * shade + add);
    buf[j * 4 + 1] = clamp(((c >> 8) & 255) * shade + add);
    buf[j * 4 + 2] = clamp((c & 255) * shade + add + 7 * (1 - light));
    buf[j * 4 + 3] = 255;
  }
  const out=sharp(buf, { raw: { width: n, height: n, channels: 4 } })
    .resize(size)
    .webp({ quality: 91, alphaQuality: 95 });
  return path?out.toFile(path):out.png().toBuffer();
}
(async () => {
  RoundedBoxGeometry = (
    await import(pathToFileURL(require.resolve('three/addons/geometries/RoundedBoxGeometry.js')))
  ).RoundedBoxGeometry;
  fs.mkdirSync('art', { recursive: true });
  const ids = process.argv.slice(2).map(Number);
  for (const i of ids.length ? ids : Array.from({ length: 16 }, (_, i) => i + 1)) {
    if(process.env.POSES){
      const size=384,frames=[];
      for(let k=0;k<24;k++){
        const t=k/23;
        const yaw=i===7?.3:i===12?-.3:i===10?-.105:i%2?.217:-.217;
        const input=await draw(toy(i,t),yaw+.21*Math.sin(t*Math.PI*2),size);
        frames.push({input,left:k%6*size,top:Math.floor(k/6)*size});
      }
      fs.mkdirSync('art/motion',{recursive:true});
      await sharp({create:{width:size*6,height:size*4,channels:4,background:'#00000000'}})
        .composite(frames).webp({quality:86}).toFile(`art/motion/${i}.webp`);
      continue;
    }
    const model = toy(i);
    await draw(
      model,
      i === 7 ? 0.3 : i === 12 ? -0.3 : i === 10 ? -0.105 : i % 2 ? 0.217 : -0.217,
      800,
      `art/${i}.webp`,
    );
    if (process.env.SHEETS) {
      for (const [view, angle] of Object.entries({ front: 0, side: 1.57, back: Math.PI }))
        await draw(model, angle, 384, `${process.env.SHEETS}/${i}-${view}.webp`);
    }
  }
})();
