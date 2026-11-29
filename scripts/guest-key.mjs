import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const GUEST_INPUTS = [
  'guest/Dockerfile',
  'guest/export-mininet-source.py',
  'guest/init',
  'guest/lab.py',
  'guest/trim-modules.sh',
  'scripts/build-guest.sh',
  'scripts/package-guest.mjs',
];

function assertEveryGuestFileIsAnInput() {
  const unlisted = fs
    .readdirSync(path.join(root, 'guest'))
    .filter((name) => !name.startsWith('.'))
    .map((name) => `guest/${name}`)
    .filter((file) => !GUEST_INPUTS.includes(file));
  if (unlisted.length > 0) {
    throw new Error(
      `Add ${unlisted.join(', ')} to GUEST_INPUTS in scripts/guest-key.mjs, or move it out of guest/.`,
    );
  }
}

export function guestKey() {
  assertEveryGuestFileIsAnInput();
  const hash = createHash('sha256');
  for (const file of GUEST_INPUTS) {
    hash.update(file).update('\0');
    hash.update(fs.readFileSync(path.join(root, file))).update('\0');
  }
  return hash.digest('hex');
}

export function guestDir(key = guestKey()) {
  return path.join(root, 'public', 'vm', 'guest', key);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(process.argv[2] === '--dir' ? guestDir() : guestKey());
}
