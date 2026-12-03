// src/room.js を dist/room3d.js にまとめる。
// node_modules は Google ドライブの同期対象外（既定は C:/dev-envs/gyoukan_marathon）に置く。
import {createRequire} from 'node:module';

const envDir = (process.env.GYOUKAN_ENV || 'C:/dev-envs/gyoukan_marathon').replaceAll(String.fromCharCode(92), '/');
const esbuild = createRequire(envDir + '/package.json')('esbuild');

await esbuild.build({
  entryPoints: ['src/room.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/room3d.js',
  nodePaths: [envDir + '/node_modules'],
  logLevel: 'info'
});
