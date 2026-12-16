// Offline build. Resolve packages from the external tool directory via NODE_PATH.
const fs = require('node:fs'),
  path = require('node:path'),
  esbuild = require('esbuild');
const nodePaths = (process.env.NODE_PATH || '').split(path.delimiter);
const base = { nodePaths, bundle: true, logLevel: 'warning' };
if (process.argv.includes('--models')) {
  const code = esbuild.buildSync({
    ...base,
    stdin: {
      resolveDir: __dirname,
      contents: `
    import {figure} from './figures.mjs';
    import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
    export {figure,GLTFExporter};
  `,
    },
    write: false,
    format: 'cjs',
    platform: 'node',
  }).outputFiles[0].text;
  const compiled = {};
  Function('module', 'require', code)(compiled, require);
  const api = compiled.exports;
  global.FileReader = class {
    async readAsArrayBuffer(blob) {
      this.result = await blob.arrayBuffer();
      this.onloadend();
    }
  };
  (async () => {
    fs.mkdirSync('studio/godot/models', { recursive: true });
    const exporter = new api.GLTFExporter();
    for (let i = 1; i <= 16; i++) {
      const glb = await exporter.parseAsync(api.figure(i), { binary: true, trs: true });
      fs.writeFileSync(`studio/godot/models/${String(i).padStart(2, '0')}.glb`, Buffer.from(glb));
    }
  })();
} else {
  const bundle = esbuild.buildSync({
    ...base,
    entryPoints: ['studio/viewer.mjs'],
    outfile: 'art/viewer.js',
    write:false,
    format: 'esm',
    minify: true,
  });
  fs.writeFileSync('art/viewer.js',bundle.outputFiles[0].text.replace(/[ \t]+$/gm,''));
  fs.copyFileSync(path.join(path.dirname(require.resolve('three')), '../LICENSE'), 'art/three-LICENSE.txt');
}
