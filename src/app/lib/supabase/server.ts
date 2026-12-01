import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies, headers } from 'next/headers'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { authConfigured, supabaseConfig } from './config'
import type { Database } from './database.types'
import { boundedFetch, optionalAuth } from './availability'

export async function createClient(signal?: AbortSignal) {
  const store = await cookies()
  const { url, key } = supabaseConfig()
  return createServerClient<Database>(url, key, {
    global: { fetch: boundedFetch(signal) },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        if (signal?.aborted) return
        try {
          values.forEach(({ name, value, options }) =>
            store.set(name, value, options),
          )
        } catch {
          /* Server Components cannot write cookies; proxy refreshes them. */
        }
      },
    },
  })
}
export const currentUser = cache(async () => {
  // Keep account-aware pages dynamic even when build-time auth settings are
  // absent. Deployments and outage tests can provide them only at runtime.
  const requestHeaders = await headers()
  if (!authConfigured()) return null
  if (requestHeaders.get('x-rentflow-guest') === '1') return null
  return optionalAuth(async (signal) => {
    const supabase = await createClient(signal)
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    return error ? null : user
  })
})
export async function requireUser() {
  const user = await currentUser()
  if (!user) redirect('/login')
  return user
}
