import { describe, it, expect, vi, beforeEach } from 'vitest'
import handler, { resolveLegacyRedirect } from '../../server/middleware/00.legacy-host'

const resolve = (url: string) => resolveLegacyRedirect(new URL(url))

describe('resolveLegacyRedirect', () => {
  it('旧ドメインの画面を path と query ごと新ドメインへ送る', () => {
    expect(resolve('https://ohishi2.mtamaramu.com/')).toBe('https://dtako-logs.ippoan.org/')
    expect(resolve('https://ohishi2.mtamaramu.com/tickets/1?lw=ohishi&a=b'))
      .toBe('https://dtako-logs.ippoan.org/tickets/1?lw=ohishi&a=b')
  })

  it('path が // で始まっても転送先の host は変わらない', () => {
    expect(new URL(resolve('https://ohishi2.mtamaramu.com//evil.example/')!).host)
      .toBe('dtako-logs.ippoan.org')
  })

  it('旧ドメインの /api/ は転送しない', () => {
    expect(resolve('https://ohishi2.mtamaramu.com/api/proxy/dtako-logs/current')).toBeNull()
  })

  it('新ドメインと localhost は転送しない (転送ループにならない)', () => {
    expect(resolve('https://dtako-logs.ippoan.org/')).toBeNull()
    expect(resolve('http://localhost:3000/')).toBeNull()
  })
})

describe('legacy-host handler', () => {
  const sendRedirect = vi.fn()

  beforeEach(() => {
    sendRedirect.mockReset()
    vi.stubGlobal('getRequestURL', (event: { url: string }) => new URL(event.url))
    vi.stubGlobal('sendRedirect', sendRedirect)
  })

  it('旧ドメインは 302 で転送する', () => {
    const event = { url: 'https://ohishi2.mtamaramu.com/' } as any
    handler(event)
    expect(sendRedirect).toHaveBeenCalledWith(event, 'https://dtako-logs.ippoan.org/', 302)
  })

  it('新ドメインは何もしない', () => {
    expect(handler({ url: 'https://dtako-logs.ippoan.org/' } as any)).toBeUndefined()
    expect(sendRedirect).not.toHaveBeenCalled()
  })
})
