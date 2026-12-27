import type { H3Event } from 'h3'
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from '#shared/auth'
import { hasStatusCode } from '#shared/errors'

/**
 * Runs an upstream call with the visitor's access token, refreshing the session
 * once if the token is rejected. Throws a 401 when there is no valid session.
 */
export async function withSession<T>(event: H3Event, call: (accessToken: string) => Promise<T>): Promise<T> {
  const accessToken = getCookie(event, ACCESS_TOKEN_COOKIE)

  if (!accessToken) {
    throw createError({ statusCode: 401, statusMessage: 'Non authentifié' })
  }

  try {
    return await call(accessToken)
  } catch (error) {
    if (!hasStatusCode(error, 401)) {
      throw error
    }

    const refreshToken = getCookie(event, REFRESH_TOKEN_COOKIE)
    if (!refreshToken) {
      clearAuthCookies(event)
      throw error
    }

    try {
      const refreshed = await refreshUpstream(refreshToken)
      setAuthCookies(event, refreshed.accessToken, refreshed.refreshToken)
      return await call(refreshed.accessToken)
    } catch (refreshError) {
      clearAuthCookies(event)
      throw refreshError
    }
  }
}
