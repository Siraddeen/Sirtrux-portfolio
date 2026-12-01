import { createServer } from 'node:net'
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const vite = ['node_modules/vite/bin/vite.js', 'sirtrux-studio/node_modules/vite/bin/vite.js']
const ports = [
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
if (process.argv.includes('--doctor')) {
  console.log('Node:', process.version)
  for (const [i, file] of vite.entries())
    console.log(file, existsSync(file) ? 'installed' : 'missing', origins[i], availability[i])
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
  for (const origin of origins)
    console.log(
      origin,
      'HTTP',
      await fetch(origin + '/__sirtrux/projects', { signal: AbortSignal.timeout(1500) })
        .then((r) => r.status)
        .catch(() => 'offline'),
    )
  console.log(
    'FreeCAD: run python tools/cad-converter/convert.py doctor to check the configured Python runtime.',
  )
  console.log('Supabase and local demo settings are defined separately in each app’s environment.')
} else {
  if (vite.some((file) => !existsSync(file)))
    throw new Error('Run npm ci in both application roots first.')
  if (availability.some((status) => status !== 'available'))
    throw new Error(
      ports.map((p, i) => p + ' ' + availability[i]).join(', ') +
        '. Set the SIRTRUX_PORTFOLIO_PORT and SIRTRUX_STUDIO_PORT variables.',
    )
  const env = {
    ...process.env,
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
  async function ready(origin) {
    for (let attempt = 0; attempt < 40 && !stopped; attempt++) {
      if (
        await fetch(origin + '/__sirtrux/projects', { signal: AbortSignal.timeout(1000) })
          .then((r) => r.ok)
          .catch(() => false)
      )
        return true
      await delay(500)
    }
    return false
  }
  if ((await Promise.all(origins.map(ready))).every(Boolean))
    console.log('Portfolio:', origins[0], 'Studio:', origins[1])
  else if (!stopped) {
    console.error('Development health checks failed.')
    stop(1)
  }
}
