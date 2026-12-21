import { resolve } from 'node:path';

const serverDir = process.env.KRISHIHAAT_SERVER_DIR;
if (!serverDir) throw new Error('Set KRISHIHAAT_SERVER_DIR to a krishihaat-server checkout.');

// Executed with the SERVER's vitest binary so Vite's module runner handles Mongoose's CommonJS interop.
export default {
  root: serverDir,
  test: { include: [resolve(process.cwd(), 'e2e/real/real-server.harness.ts')], testTimeout: 0, hookTimeout: 0, pool: 'forks', fileParallelism: false, reporters: ['default'] },
  server: { fs: { strict: false } },
};
