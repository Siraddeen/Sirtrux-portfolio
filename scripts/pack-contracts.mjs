import { mkdirSync, copyFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const compile = spawnSync(
  process.execPath,
  ['node_modules/typescript/bin/tsc', '-p', 'shared/contracts'],
  { stdio: 'inherit' },
)
if (compile.error || compile.status !== 0)
  throw compile.error ?? new Error('Shared contracts did not compile.')
mkdirSync('vendor', { recursive: true })
mkdirSync('sirtrux-studio/vendor', { recursive: true })
const args = ['pack', './shared/contracts', '--pack-destination', 'vendor', '--json']
const result =
  process.platform === 'win32'
    ? spawnSync('cmd.exe', ['/d', '/s', '/c', 'npm ' + args.join(' ')], { encoding: 'utf8' })
    : spawnSync('npm', args, { encoding: 'utf8' })
if (result.error || result.status !== 0) throw result.error ?? new Error(result.stderr)
const [{ filename }] = JSON.parse(result.stdout)
copyFileSync('vendor/' + filename, 'sirtrux-studio/vendor/' + filename)
console.log(filename)
