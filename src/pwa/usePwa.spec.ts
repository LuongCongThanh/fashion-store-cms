import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { ref } from 'vue'

type RegisterOptions = { onRegisteredSW?: (url: string, reg: { update: () => Promise<void> } | undefined) => void }

const register = vi.hoisted(() => ({
  options: undefined as RegisterOptions | undefined,
  updateServiceWorker: vi.fn(async () => {}),
}))

vi.mock('virtual:pwa-register/vue', () => ({
  useRegisterSW(options: RegisterOptions) {
    register.options = options
    return { needRefresh: ref(true), offlineReady: ref(false), updateServiceWorker: register.updateServiceWorker }
  },
}))

const { usePwa } = await import('./usePwa')

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
  register.updateServiceWorker.mockClear()
})

it('exposes needRefresh and reloads into the waiting service worker', async () => {
  const { needRefresh, reload } = usePwa()

  expect(needRefresh.value).toBe(true)
  await reload()
  expect(register.updateServiceWorker).toHaveBeenCalledWith(true)
})

it('checks for a new version every 60 minutes and when the tab becomes visible again (§R.2)', async () => {
  usePwa()
  const reg = { update: vi.fn(async () => {}) }
  register.options?.onRegisteredSW?.('/sw.js', reg)

  vi.advanceTimersByTime(60 * 60 * 1000)
  expect(reg.update).toHaveBeenCalledTimes(1)

  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' })
  document.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(reg.update).toHaveBeenCalledTimes(2)
})

it('does nothing when the browser registered no service worker', () => {
  usePwa()
  expect(() => register.options?.onRegisteredSW?.('/sw.js', undefined)).not.toThrow()
})
