// Bound the whole auth operation, including the SDK's refresh retries.
export async function optionalAuth<T>(
  operation: (signal: AbortSignal) => Promise<T>,
): Promise<T | null> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      operation(controller.signal),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          controller.abort()
          resolve(null)
        }, 2000)
      }),
    ])
  } catch {
    return null
  } finally {
    clearTimeout(timer)
    controller.abort()
  }
}

export function boundedFetch(signal?: AbortSignal): typeof fetch {
  return (input, init) =>
    fetch(input, {
      ...init,
      signal: AbortSignal.any([
        AbortSignal.timeout(3000),
        ...(signal ? [signal] : []),
        ...(init?.signal ? [init.signal] : []),
      ]),
    })
}
