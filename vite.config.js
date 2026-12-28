import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

// Replaces each model.glb in dist/ with a gzipped model.glbz, about a quarter of the size.
const zipModels = {
  name: 'zip-models', apply: 'build',
  closeBundle() {
    for (const f of readdirSync('dist/models', { recursive: true }).map(String).filter(f => f.endsWith('.glb'))) {
      writeFileSync(`dist/models/${f}z`, gzipSync(readFileSync(`dist/models/${f}`), { level: 9 })); rmSync(`dist/models/${f}`);
    }
  },
};
export default { plugins: [zipModels], build: { target: 'es2022', chunkSizeWarningLimit: 900 } };
