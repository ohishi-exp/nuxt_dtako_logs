/**
 * 旧ドメイン ohishi2.mtamaramu.com の画面を dtako-logs.ippoan.org へ転送する。
 *
 * ログインの cookie (logi_auth_token) は Domain=.ippoan.org なので旧ドメインには届かず、
 * Cloudflare Access とアプリで 2 回ログインが要る。新ドメインなら 1 回で済む。
 *
 * - path と query はそのまま引き継ぐ (`?lw=` / `?lw_callback` / `?logout`)。
 *   fragment の token は browser が転送先へ引き継ぐ
 * - `/api/` は転送しない (開いたままの旧ドメインの画面が別 origin への要求で壊れないように)
 * - 302 にする (301 は browser が覚えるので、戻せなくなる)
 * - ファイル名の `00.` は auth.ts (ログイン画面への転送) より先に動かすため
 */
const LEGACY_HOST = 'ohishi2.mtamaramu.com'
const CANONICAL_ORIGIN = 'https://dtako-logs.ippoan.org'

/** 転送先の URL。転送しないときは null */
export function resolveLegacyRedirect(url: URL): string | null {
  if (url.hostname !== LEGACY_HOST) return null
  if (url.pathname.startsWith('/api/')) return null
  return `${CANONICAL_ORIGIN}${url.pathname}${url.search}`
}

export default defineEventHandler((event) => {
  const target = resolveLegacyRedirect(getRequestURL(event))
  if (target) return sendRedirect(event, target, 302)
})
