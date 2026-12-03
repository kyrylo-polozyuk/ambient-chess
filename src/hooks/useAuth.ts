import {
  audiotool,
  type AuthenticatedClient,
  type BrowserAuthResult,
} from "@audiotool/nexus"
import { useCallback, useEffect, useRef, useState } from "react"

// OIDC Configuration - same client as ambient-chess for Audiotool ecosystem
const CLIENT_ID = "d9c42b96-c08e-4afa-be36-9d3844777012"
const REDIRECT_URL =
  import.meta.env.MODE === "development"
    ? "http://127.0.0.1:5173/"
    : ((import.meta.env.VITE_REDIRECT_URL as string | undefined) ??
      "https://kyrylo-polozyuk.github.io/ambient-chess-restart/")
const SCOPE = "project:write"

export type AuthStatus = "checking" | "logged-out" | "logged-in"

type UseAuthReturn = {
  client: AuthenticatedClient | undefined
  authStatus: AuthStatus
  loading: boolean
  authError: string | undefined
  handleLogin: () => void
  handleLogout: () => void
}

const getAuthStatus = (
  authResult: BrowserAuthResult | undefined,
): AuthStatus => {
  if (authResult === undefined) return "checking"
  return authResult.status === "authenticated" ? "logged-in" : "logged-out"
}

export const useAuth = (): UseAuthReturn => {
  const [authResult, setAuthResult] = useState<BrowserAuthResult | undefined>(
    undefined,
  )
  const [authError, setAuthError] = useState<string | undefined>(undefined)
  const hasInitialized = useRef(false) // TODO this is to avoid double execution in React StrictMode. Without this there is a 500 error, but we need to investigate it

  // Initialize auth on mount, which also completes the OAuth callback if present
  useEffect(() => {
    // Prevent double execution in React StrictMode
    if (hasInitialized.current) {
      return
    }
    hasInitialized.current = true
    const initializeAuth = async () => {
      // Read before audiotool(), which strips the OAuth params from the URL
      const params = new URLSearchParams(window.location.search)
      const isOAuthCallback = params.has("code") || params.has("error")

      const result = await audiotool({
        clientId: CLIENT_ID,
        redirectUrl: REDIRECT_URL,
        scope: SCOPE,
      })
      setAuthResult(result)
      // Outside a login callback, errors come from refreshing a stale stored
      // session, which should just look logged out
      if (result.status === "unauthenticated" && isOAuthCallback) {
        setAuthError(result.error?.message)
      }
    }

    void initializeAuth()
  }, [])

  const handleLogin = useCallback(() => {
    if (authResult?.status === "unauthenticated") {
      authResult.login()
    }
  }, [authResult])

  const handleLogout = useCallback(() => {
    if (authResult?.status === "authenticated") {
      authResult.logout()
    }
  }, [authResult])

  return {
    client: authResult?.status === "authenticated" ? authResult : undefined,
    authStatus: getAuthStatus(authResult),
    loading: false,
    authError,
    handleLogin,
    handleLogout,
  }
}
