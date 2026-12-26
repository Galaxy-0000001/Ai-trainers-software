/**
 * Runs after `vite build`: copies everything in dist/ into the parent folder
 * (Ai-trainers-software/), which is the folder that gets deployed.
 *
 * Old build files in the parent are removed first (the assets/ folder and old
 * workbox-*.js), so stale hashed files don't pile up. Nothing else in the parent
 * is touched: React-project/, .git, .gitignore and any other files stay.
 */
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = join(projectDir, 'dist');
const targetDir = resolve(projectDir, '..');

if (!existsSync(distDir)) {
  console.error('dist/ not found. Run vite build first.');
  process.exit(1);
}

// Remove old build output only
rmSync(join(targetDir, 'assets'), { recursive: true, force: true });
for (const name of readdirSync(targetDir)) {
  if (/^workbox-.*\.js$/.test(name)) rmSync(join(targetDir, name), { force: true });
}

cpSync(distDir, targetDir, { recursive: true });
console.log(`Copied dist/ to ${targetDir}`);
