import { createServer } from 'node:net'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { join } from 'node:path'
import { parseEnv } from 'node:util'

const vite = ['node_modules/vite/bin/vite.js', 'sirtrux-studio/node_modules/vite/bin/vite.js']
const review = process.argv.includes('--review')
const ports = review
  ? [58319, 58321]
  : [
      Number(process.env.SIRTRUX_PORTFOLIO_PORT ?? 58173),
      Number(process.env.SIRTRUX_STUDIO_PORT ?? 58174),
    ]
const origins = ports.map((port) => 'http://127.0.0.1:' + port)
function probe(port) {
  return new Promise((resolve) => {
    const server = createServer()
    server.once('error', (error) => resolve(error.code))
    server.listen(port, '127.0.0.1', () => server.close(() => resolve('available')))
  })
}
if (
  ports.some((port) => !Number.isInteger(port) || port < 1024 || port > 65535) ||
  ports[0] === ports[1]
)
  throw new Error('Configure two distinct development ports from 1024 to 65535.')
const availability = await Promise.all(ports.map(probe))
async function identify(origin, app) {
  try {
    const response = await fetch(origin, { redirect: 'error', signal: AbortSignal.timeout(1500) })
    return response.ok && (await response.text()).includes('name="sirtrux-app" content="' + app + '"')
  } catch {
    return false
  }
}
const names = ['portfolio', 'studio']
const occupied = await Promise.all(
  availability.map(async (status, i) =>
    status === 'EADDRINUSE'
      ? (await identify(origins[i], names[i]))
        ? 'expected application running'
        : 'occupied by an unknown application'
      : status,
  ),
)
function environmentStatus(root) {
  const values = Object.assign(
    {},
    ...['.env', '.env.local', '.env.development', '.env.development.local']
      .map((file) => join(root, file))
      .filter(existsSync)
      .map((file) => parseEnv(readFileSync(file, 'utf8'))),
    process.env,
  )
  const mode = values.VITE_DATA_MODE || 'local'
  if (mode === 'local') return 'local development mode'
  if (mode !== 'supabase') return 'invalid VITE_DATA_MODE'
  const missing = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'].filter(
    (name) => !values[name]?.trim(),
  )
  return missing.length
    ? 'Supabase configuration missing ' + missing.join(', ')
    : 'Supabase settings present'
}
if (process.argv.includes('--doctor')) {
  console.log('Node:', process.version)
  for (const [i, file] of vite.entries())
    console.log(file, existsSync(file) ? 'installed' : 'missing', origins[i], occupied[i])
  const name = JSON.parse(readFileSync('package.json', 'utf8')).dependencies[
    '@sirtrux/contracts'
  ].replace('file:', '')
  console.log(
    'Contract archives:',
    existsSync(name) &&
      existsSync('sirtrux-studio/' + name) &&
      readFileSync(name).equals(readFileSync('sirtrux-studio/' + name))
      ? 'identical'
      : 'missing or mismatched',
  )
  console.log(
    'FreeCAD: run python tools/cad-converter/convert.py doctor to check the configured Python runtime.',
  )
  console.log('Portfolio:', environmentStatus('.'))
  console.log('Studio:', environmentStatus('sirtrux-studio'))
} else {
  if (vite.some((file) => !existsSync(file)))
    throw new Error('Run npm ci in both application roots first.')
  if (availability.some((status) => status !== 'available'))
    throw new Error(
      ports.map((p, i) => p + ' ' + occupied[i]).join(', ') +
        '. Set the SIRTRUX_PORTFOLIO_PORT and SIRTRUX_STUDIO_PORT variables.',
    )
  const env = {
    ...process.env,
    ...(review
      ? {
          SIRTRUX_STATE_SCOPE: 'review',
          VITE_DATA_MODE: 'local',
          VITE_SUPABASE_URL: '',
          VITE_SUPABASE_PUBLISHABLE_KEY: '',
        }
      : {}),
    SIRTRUX_PORTFOLIO_PORT: String(ports[0]),
    SIRTRUX_STUDIO_PORT: String(ports[1]),
  }
  const children = ['.', 'sirtrux-studio'].map((cwd, i) =>
    spawn(
      process.execPath,
      [
        'node_modules/vite/bin/vite.js',
        '--host',
        '127.0.0.1',
        '--port',
        String(ports[i]),
        '--strictPort',
        '--bypass-lock',
      ],
      { cwd, env, stdio: 'inherit' },
    ),
  )
  let stopped = false
  function stop(code) {
    if (stopped) return
    stopped = true
    process.exitCode = code
    for (const child of children) if (child.exitCode === null) child.kill()
  }
  process.on('SIGINT', () => stop(0))
  process.on('SIGTERM', () => stop(0))
  for (const child of children) {
    child.on('exit', () => stop(1))
    child.on('error', (error) => {
      console.error(error.message)
      stop(1)
    })
  }
  async function ready(origin, app) {
    for (let attempt = 0; attempt < 40 && !stopped; attempt++) {
      if (await identify(origin, app)) return true
      await delay(500)
    }
    return false
  }
  if ((await Promise.all(origins.map((origin, i) => ready(origin, names[i])))).every(Boolean))
    console.log('Portfolio:', origins[0], 'Studio:', origins[1])
  else if (!stopped) {
    console.error('Development health checks failed.')
    stop(1)
  }
}
