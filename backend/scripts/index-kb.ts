import { existsSync, unlinkSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const okFile = join(root, 'data', '.index-kb.ok')

if (existsSync(okFile)) unlinkSync(okFile)

const args = ['--env-file=.env.dev.backend', 'run', 'scripts/index-kb-run.ts', ...process.argv.slice(2)]
const result = spawnSync(process.execPath, args, {
  cwd: root,
  stdio: ['inherit', 'pipe', 'pipe'],
  env: process.env,
})

if (result.stdout?.length) process.stdout.write(result.stdout)

if (existsSync(okFile)) {
  unlinkSync(okFile)
  process.exit(0)
}

if (result.stderr?.length) process.stderr.write(result.stderr)
process.exit(result.status ?? 1)
