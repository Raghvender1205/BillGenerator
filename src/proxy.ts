import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { authConfigured, supabaseConfig } from './app/lib/supabase/config'
import { boundedFetch, optionalAuth } from './app/lib/supabase/availability'

export async function proxy(request: NextRequest) {
  // Only the public builder can opt into guest mode. Never trust an incoming
  // internal header, and forward the choice to both the page and its header.
  const guest =
    request.nextUrl.pathname === '/' &&
    request.nextUrl.searchParams.get('guest') === '1'
  request.headers.delete('x-rentflow-guest')
  if (guest) request.headers.set('x-rentflow-guest', '1')
  let response = NextResponse.next({ request: { headers: request.headers } })
  // Authenticated HTML and cookie responses must never enter a shared cache.
  response.headers.set('Cache-Control', 'private, no-store, max-age=0')
  if (guest || !authConfigured()) return response
  const { url, key } = supabaseConfig()
  await optionalAuth(async (signal) => {
    const supabase = createServerClient(url, key, {
      global: { fetch: boundedFetch(signal) },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (values, headers) => {
          if (signal.aborted) return
          values.forEach(({ name, value }) => request.cookies.set(name, value))
          const next = NextResponse.next({
            request: { headers: request.headers },
          })
          response.cookies
            .getAll()
            .forEach((cookie) => next.cookies.set(cookie))
          values.forEach(({ name, value, options }) =>
            next.cookies.set(name, value, options),
          )
          Object.entries(headers).forEach(([name, value]) =>
            next.headers.set(name, value),
          )
          next.headers.set('Cache-Control', 'private, no-store, max-age=0')
          response = next
        },
      },
    })
    await supabase.auth.getClaims()
  })
  return response
}
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff|ico)$).*)',
  ],
}
