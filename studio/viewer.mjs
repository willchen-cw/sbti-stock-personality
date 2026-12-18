import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { angle, figure } from './figures.mjs';
import clips from './clips.json';
import { particleField } from './particles.mjs';
import { catRig } from './cats/pose.mjs';

let renderer, env;
function light(scene, color, strength, x, y, z) {
  const lamp = new T.DirectionalLight(color, strength);
  lamp.position.set(x, y, z);
  scene.add(lamp);
  return lamp;
}
function createRenderer() {
  if (renderer && !renderer.getContext().isContextLost()) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!context) throw Error('WebGL2 unavailable');
  renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  env = pmrem.fromScene(room, 0.04);
  pmrem.dispose();
  room.dispose();
}

export function create(id, resolution = 560, cat = false) {
  createRenderer();
  renderer.setSize(resolution, resolution, false);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2.41, 2.41, 2.41, -2.41, 0.1, 32);
  camera.position.set(0, 2.85, 9);
  camera.lookAt(0, 2.08, 0);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.58;
  const key = light(scene, 0xfff2d7, 2.14, -4, 6, 5);
  key.castShadow = true;
  key.target.position.y = 2;
  scene.add(key.target);
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, bottom: -3, top: 3, near: 0.1, far: 18 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.014;
  key.shadow.bias = -0.00035;
  light(scene, 0xb7dbff, 1.11, 5, 1, 3);
  light(scene, 0xfff8ea, 3.3, 1, 3, -4);
  const rig = cat ? catRig(id, camera) : null;
  const model = rig ? rig.model : figure(id);
  scene.add(model);
  const yaw = rig ? rig.yaw : angle(id);
  const pose = rig ? rig.pose : classicPose();
  function frame(t = 4.3, view = yaw) {
    if (renderer.getContext().isContextLost()) throw Error('Context lost');
    if (renderer.domElement.width !== resolution) renderer.setSize(resolution, resolution, false);
    pose(t, view);
    renderer.render(scene, camera);
    return renderer.domElement;
  }
  function classicPose() {
  const find = (k) => model.getObjectByName(k);
  const bindings = Object.entries(clips[id - 1]).map(([path, samples]) => {
    const [name, prop, axis] = path.split(':');
    return [find(name.split('__').pop())[prop], axis, samples];
  });
  const eyes = [find('Eye0'), find('Eye2')];
  const accessory = find('Accessory'),
    baseZ = accessory.rotation.z;
  const prop = find('Prop');
  const arms = [0, 2].map((index) => ({
    arm: find('Arm' + index),
    grip: find('Grip' + index),
    anchor: new T.Vector3((index - 1) * 0.52, 1.57, 0.04),
  }));
  const up = new T.Vector3(0, 1, 0),
    delta = new T.Vector3();
  const travel = [1, 9, 10, 13].includes(id);
  return (t, view) => {
    const at = Math.min(t * 30, 129),
      k = Math.floor(at);
    for (const [target, key, samples] of bindings)
      target[key] = T.MathUtils.lerp(samples[k], samples[Math.min(129, k + 1)], at - k) / 10000;
    const pulse = Math.sin(Math.PI * T.MathUtils.clamp((t - 0.55) / 2.55, 0, 1)) ** 2;
    const blink = Math.max(...[0.51, 2.23, 3.38].map((n) => Math.exp(-(((t - n) * 19) ** 2))));
    eyes.forEach((eye) => (eye.scale.y = 1 - 0.9 * blink));
    model.rotation.y =
      view - 0.77 * Math.max(0, 1 - t / 0.71) ** 2 + (id === 7 || id === 5 ? -0.16 : 0.13) * pulse;
    model.position.y = travel ? Math.abs(Math.sin(((t - 0.78) * Math.PI) / 0.3)) * pulse * 0.13 : 0;
    if (id === 14) for (const s of [-1, 1]) find('Ear' + (s + 1)).rotation.z = s * (-0.656 + 0.59 * pulse);
    if (id === 10)
      for (const s of [-1, 1, 0])
        find('Leaf' + (s + 1)).rotation.z = -s * 0.43 - 0.12 + 0.13 * Math.sin(9 * t + s * 0.8) * pulse;
    if (id === 7) find('Plant').scale.setScalar(1 + 0.5 * pulse);
    if (id === 4 || id === 6) accessory.rotation.y = 2 * Math.PI * T.MathUtils.smoothstep(t, 0.79, 2.63);
    if (id === 14) accessory.rotation.z = baseZ + Math.sin(t * 20) * pulse * 0.36;
    if (id === 12) prop.scale.setScalar(1 + 0.105 * pulse);
    for (const { arm, grip, anchor } of arms) {
      grip.parent.updateMatrix();
      delta.copy(grip.position).applyMatrix4(grip.parent.matrix).sub(anchor);
      arm.position.copy(anchor).addScaledVector(delta, 0.5);
      arm.scale.y = delta.length() * 0.5 + 0.09;
      arm.quaternion.setFromUnitVectors(up, delta.normalize());
    }
    camera.zoom = 1 + 0.055 * pulse;
    camera.updateProjectionMatrix();
  };
  }
  let field;
  function particles(time) {
    if (!field) {
      frame();
      field = particleField(model, camera, resolution);
    }
    return field.draw(renderer, time);
  }
  function dispose() {
    field?.dispose();
    model.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    key.shadow.dispose();
    renderer.renderLists.dispose();
  }
  return { frame, particles, dispose, yaw };
}
