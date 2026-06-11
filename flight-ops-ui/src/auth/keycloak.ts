import Keycloak from 'keycloak-js'

/**
 * Keycloak istemcisi. Uygulama acilirken main.tsx icinde init edilir;
 * kullanici giris yapmamissa Keycloak login sayfasina yonlendirilir
 * (Authorization Code + PKCE akisi).
 */
export const keycloak = new Keycloak({
  url: import.meta.env.VITE_KEYCLOAK_URL ?? 'http://localhost:8085',
  realm: import.meta.env.VITE_KEYCLOAK_REALM ?? 'flight-ops',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'flight-frontend',
})

export function initKeycloak(): Promise<boolean> {
  return keycloak.init({
    onLoad: 'login-required',
    pkceMethod: 'S256',
    checkLoginIframe: false,
  })
}

export function hasRole(role: string): boolean {
  return keycloak.realmAccess?.roles.includes(role) ?? false
}

export const isAdmin = () => hasRole('flight-admin')

export function logout() {
  keycloak.logout({ redirectUri: window.location.origin })
}
