// Bundles src/ + three.js + assets/robot.glb into ONE self-contained index.html
// that opens with a double-click, offline, in any modern browser.
//
//   node build.mjs <folder containing node_modules with three@0.170.0 and esbuild>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const deps = process.argv[2] ?? here;
const require = createRequire(join(deps, 'package.json'));
const esbuild = require('esbuild');
const threeDir = join(deps, 'node_modules', 'three');

const result = await esbuild.build({
  entryPoints: [join(here, 'src', 'main.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  write: false,
  target: 'es2020',
  loader: { '.glb': 'binary' },
  alias: { three: join(threeDir, 'build', 'three.module.js') },
  plugins: [{
    name: 'three-addons',
    setup(b) {
      b.onResolve({ filter: /^three\/addons\// }, (a) => ({
        path: join(threeDir, 'examples', 'jsm', a.path.slice('three/addons/'.length)),
      }));
    },
  }],
});

const js = result.outputFiles[0].text.replaceAll('</script', '<\\/script');
const html = readFileSync(join(here, 'src', 'template.html'), 'utf8').replace('<script>/*BUNDLE*/</script>', () => `<script>${js}</script>`);
writeFileSync(join(here, 'index.html'), html);
console.log(`index.html written: ${(html.length / 1024).toFixed(0)} KB`);
