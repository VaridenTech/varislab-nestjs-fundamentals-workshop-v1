import { execSync } from 'node:child_process';

export default function setup() {
  process.env.DATABASE_URL =
    'postgresql://postgres:pass123@localhost:5434/postgres?schema=public';
  execSync('npx prisma db push', { stdio: 'inherit' });
}
