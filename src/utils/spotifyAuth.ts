const TOKEN_STORAGE_KEY = 'dayboard_spotify_tokens_v1'
const PKCE_VERIFIER_KEY = 'dayboard_spotify_pkce_verifier'
const PKCE_CLIENT_KEY = 'dayboard_spotify_pkce_client'

const SCOPES = [
  'user-read-currently-playing',
  'user-read-playback-state',
  'user-read-recently-played',
  'user-modify-playback-state',
].join(' ')

interface StoredSpotifyTokens {
  accessToken: string
  refreshToken: string
  expiresAt: number // ms epoch
  clientId: string
}

export function getSpotifyRedirectUri(): string {
  return `${window.location.origin}/`
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function generateVerifier(): string {
  const random = new Uint8Array(64)
  crypto.getRandomValues(random)
  return base64UrlEncode(random)
}

async function generateChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return base64UrlEncode(new Uint8Array(digest))
}

function loadTokens(): StoredSpotifyTokens | null {
  try {
    const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StoredSpotifyTokens
  } catch {
    return null
  }
}

function saveTokens(tokens: StoredSpotifyTokens) {
  window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens))
}

export function isSpotifyConnected(): boolean {
  return Boolean(loadTokens()?.accessToken)
}

export function disconnectSpotify() {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  window.localStorage.removeItem(PKCE_VERIFIER_KEY)
  window.localStorage.removeItem(PKCE_CLIENT_KEY)
}

export async function startSpotifyLogin(clientId: string): Promise<void> {
  const cleanId = clientId.trim()
  if (!cleanId) return

  const verifier = generateVerifier()
  const challenge = await generateChallenge(verifier)

  window.localStorage.setItem(PKCE_VERIFIER_KEY, verifier)
  window.localStorage.setItem(PKCE_CLIENT_KEY, cleanId)

  const params = new URLSearchParams({
    client_id: cleanId,
    response_type: 'code',
    redirect_uri: getSpotifyRedirectUri(),
    code_challenge_method: 'S256',
    code_challenge: challenge,
    scope: SCOPES,
  })

  window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`
}

export async function handleSpotifyCallback(): Promise<
  'connected' | 'error' | 'none'
> {
  const params = new URLSearchParams(window.location.search)
  const code = params.get('code')
  const error = params.get('error')

  if (!code && !error) return 'none'

  // Clean URL query params immediately
  const cleanUrl = `${window.location.origin}${window.location.pathname}`
  window.history.replaceState({}, document.title, cleanUrl)

  if (error || !code) {
    return 'error'
  }

  const verifier = window.localStorage.getItem(PKCE_VERIFIER_KEY)
  const clientId = window.localStorage.getItem(PKCE_CLIENT_KEY)
  if (!verifier || !clientId) {
    return 'error'
  }

  try {
    const body = new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: getSpotifyRedirectUri(),
      code_verifier: verifier,
    })

    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })

    if (!res.ok) return 'error'
    const json = await res.json()

    saveTokens({
      accessToken: json.access_token,
      refreshToken: json.refresh_token ?? '',
      expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
      clientId,
    })

    window.localStorage.removeItem(PKCE_VERIFIER_KEY)
    window.localStorage.removeItem(PKCE_CLIENT_KEY)
    return 'connected'
  } catch {
    return 'error'
  }
}

export async function getValidSpotifyToken(): Promise<string | null> {
  const tokens = loadTokens()
  if (!tokens) return null

  // Still valid with 60s buffer
  if (Date.now() < tokens.expiresAt - 60_000) {
    return tokens.accessToken
  }

  if (!tokens.refreshToken) {
    disconnectSpotify()
    return null
  }

  try {
    const body = new URLSearchParams({
      client_id: tokens.clientId,
      grant_type: 'refresh_token',
      refresh_token: tokens.refreshToken,
    })

    const res = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    })

    if (!res.ok) {
      disconnectSpotify()
      return null
    }

    const json = await res.json()
    const next: StoredSpotifyTokens = {
      accessToken: json.access_token,
      refreshToken: json.refresh_token ?? tokens.refreshToken,
      expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000,
      clientId: tokens.clientId,
    }
    saveTokens(next)
    return next.accessToken
  } catch {
    return null
  }
}
