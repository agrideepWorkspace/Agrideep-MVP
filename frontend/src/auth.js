const SIGNED_OUT_KEY = 'agrideep_signed_out'

export const keycloak = {
  authenticated: sessionStorage.getItem(SIGNED_OUT_KEY) !== '1',
  token: 'local-workspace-token',
  login() {
    sessionStorage.removeItem(SIGNED_OUT_KEY)
    window.location.reload()
  },
  register() {
    sessionStorage.removeItem(SIGNED_OUT_KEY)
    window.location.reload()
  },
  logout() {
    sessionStorage.setItem(SIGNED_OUT_KEY, '1')
    window.location.reload()
  },
  async updateToken() {
    return true
  },
}

export async function initializeAuth() {
  const authenticated = sessionStorage.getItem(SIGNED_OUT_KEY) !== '1'
  keycloak.authenticated = authenticated
  return authenticated
}

export async function authorizedFetch(url, options = {}) {
  const headers = new Headers(options.headers || {})
  if (keycloak.authenticated && keycloak.token) {
    headers.set('Authorization', `Bearer ${keycloak.token}`)
  }
  return fetch(url, { ...options, headers })
}
