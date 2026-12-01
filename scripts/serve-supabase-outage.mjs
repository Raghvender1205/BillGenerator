// Local-only Supabase stand-in for server-side outage browser tests.
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'

let scenario = 'down'
let requests = 0
let testId = ''
const user = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'outage@example.test',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00Z',
}
const mock = createServer(async (request, response) => {
  if (request.url.startsWith('/__scenario')) {
    const next = new URL(request.url, 'http://localhost').searchParams.get(
      'mode',
    )
    if (next) {
      scenario = next
      requests = 0
      testId =
        new URL(request.url, 'http://localhost').searchParams.get('id') || ''
    }
    response.setHeader('Content-Type', 'application/json')
    response.end(JSON.stringify({ requests }))
    return
  }
  let requestId
  const bearer = request.headers.authorization?.replace(/^Bearer /, '')
  try {
    requestId = JSON.parse(
      Buffer.from(bearer.split('.')[1], 'base64url').toString(),
    ).test_id
  } catch {
    /* Anonymous requests have no test session. */
  }
  if (request.method === 'POST') {
    let body = ''
    for await (const chunk of request) body += chunk
    try {
      requestId = JSON.parse(body).refresh_token || requestId
    } catch {
      /* Not a refresh request. */
    }
  }
  // Previously cancelled SDK work may finish after a test changes the scenario.
  if (!requestId || requestId === testId) requests++
  // Leave the request open to exercise actual server-side cancellation.
  if (scenario === 'slow') return
  response.setHeader('Content-Type', 'application/json')
  if (scenario === 'profile-down' && request.url.startsWith('/auth/v1/user')) {
    response.end(JSON.stringify(user))
    return
  }
  response.statusCode = 503
  response.end(JSON.stringify({ message: 'Test service unavailable' }))
})
await new Promise((resolve) => mock.listen(54329, '127.0.0.1', resolve))
const child = spawn(
  'npm',
  ['run', 'start', '--', '--hostname', '127.0.0.1', '--port', '3100'],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      SUPABASE_URL: 'http://127.0.0.1:54329',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'test-publishable-key',
    },
  },
)
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    mock.closeAllConnections()
    mock.close()
    child.kill(signal)
  })
}
child.on('exit', (code) => {
  mock.closeAllConnections()
  mock.close()
  process.exitCode = code ?? 1
})
