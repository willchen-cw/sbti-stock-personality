import * as T from 'three';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';

// Sample the actual typeface used by the site so the dissolve starts inside the seal.
function sealPixels() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.font = `700 116px ${getComputedStyle(document.documentElement).getPropertyValue('--serif')}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('股', 96, 96);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(6, 6, 180, 180, 42);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(155, 36, 10, 0, Math.PI * 2);
  ctx.fill();
  const pixels = ctx.getImageData(0, 0, 192, 192).data;
  const dots = [];
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] > 110) dots.push(i / 4);
  }
  return dots;
}

function surface(model, count) {
  // Transform into world space first: a scaled eye and a head may share a unit sphere.
  const parts = [];
  let area = 0;
  model.updateMatrixWorld(true);
  model.traverse((obj) => {
    if (!obj.isMesh) return;
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', obj.geometry.attributes.position.clone().applyMatrix4(obj.matrixWorld));
    geometry.setIndex(obj.geometry.index);
    const sampler = new MeshSurfaceSampler({ geometry }).build();
    area += sampler.distribution.at(-1);
    parts.push({ sampler, area });
  });
  const dest = new Float32Array(count * 3);
  const point = new T.Vector3();
  let part = 0;
  for (let i = 0; i < count; i++) {
    while (parts[part].area < ((i + 0.5) * area) / count) part++;
    parts[part].sampler.sample(point);
    point.toArray(dest, i * 3);
  }
  return dest;
}

export function particleField(model, camera, resolution) {
  const count = resolution < 540 ? 10500 : 18000;
  const pixels = sealPixels();
  const origin = new Float32Array(count * 3);
  const seed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const j = i * 3;
    const pixel = pixels[Math.floor(Math.random() * pixels.length)];
    origin[j] = ((pixel % 192) + Math.random() - 96) / 192;
    origin[j + 1] = (96 - Math.floor(pixel / 192) - Math.random()) / 192;
    seed[j] = Math.random();
    seed[j + 1] = Math.random();
    seed[j + 2] = Math.random();
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.BufferAttribute(surface(model, count), 3));
  geometry.setAttribute('seal', new T.BufferAttribute(origin, 3));
  geometry.setAttribute('seed', new T.BufferAttribute(seed, 3));
  const material = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { clock: { value: 0 }, scale: { value: resolution / 520 } },
    vertexShader: `
      uniform float clock, scale;
      attribute vec3 seal, seed;
      varying vec4 light;
      void main() {
        float t = clock;
        float delay = seed.x * .25 + (seal.x + .5) * .31;
        float eject = smoothstep(.38 + delay, 1.58 + delay, t);
        float arrival = (position.y / 4.4) * .49 + seed.y * .28;
        float gather = smoothstep(1.40 + arrival, 2.46 + arrival, t);
        float flow = eject * (1. - gather);
        float phase = seed.y * 6.283 + (t - 1.) * (2.8 + seed.z);
        float radius = .24 + .62 * seed.x + .07 * sin(phase * 3. + t * 4.);
        float lane = floor(seed.x * 4.) * 1.571;
        float a = phase * .7 + lane + radius * 2.1;
        vec2 stream = vec2(cos(a), sin(a) * .69) * radius;
        stream.y += .18 * sin(stream.x * 5. + t * 3. + lane) + .18 * stream.x;
        stream += (seed.z - .5) * vec2(.19, .14);
        vec3 target = position - vec3(0.,2.08,0.);
        float turn = -.83 * (1.-gather) - .22 * (1.-smoothstep(2.6,3.68,t));
        target.xz = mat2(cos(turn),-sin(turn),sin(turn),cos(turn)) * target.xz;
        vec3 dest = (projectionMatrix * viewMatrix * vec4(target + vec3(0.,2.08,0.),1.)).xyz;
        vec2 p = mix(mix(seal.xy,stream,eject),dest.xy,gather);
        float flicker = .67 + .33 * sin(t * 6. + seed.z * 120.);
        float visibility = smoothstep(.18,.62,t) * (1. - smoothstep(2.98+seed.x*.43,3.86,t));
        float power = mix(.46,1.08,max(flow,gather)) * flicker * visibility;
        power *= mix(1., clamp(.81+target.z*.61,.24,1.19),gather);
        light = vec4(mix(vec3(1.,.58,.14),vec3(1.,.94,.69),seed.y),power);
        gl_Position = vec4(p,0.,1.);
        gl_PointSize = scale * (1.5 + 3.4 * seed.z * seed.z + 5. * step(.989,seed.z)) * (1. + flow * .37 + gather * .26);
      }`,
    fragmentShader: `
      varying vec4 light;
      void main(){
        float d = length(gl_PointCoord - .5) * 2.;
        float energy = exp(-d*d*8.) + .15 * (1.-smoothstep(.0,1.,d));
        gl_FragColor = vec4(light.rgb,light.a * energy);
      }`,
  });
  const points = new T.Points(geometry, material);
  points.frustumCulled = false;
  const scene = new T.Scene();
  scene.add(points);
  return {
    draw(renderer, time) {
      material.uniforms.clock.value = time;
      renderer.render(scene, camera);
      return renderer.domElement;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
