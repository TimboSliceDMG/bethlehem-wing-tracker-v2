import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dbPath = path.resolve(process.cwd(), 'data', 'local.db');
for (const suffix of ['', '-wal', '-shm']) {
  const target = `${dbPath}${suffix}`;
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
}

execFileSync(process.execPath, [path.resolve(process.cwd(), 'scripts', 'db-seed.mjs')], {
  stdio: 'inherit',
});
