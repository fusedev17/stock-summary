import type { AuthUser } from '#shared/types/auth'

export const useAuthStore = defineStore('auth', () => {
  // Cookie (not localStorage) so the token is also readable during SSR.
  const token = useCookie<string | null>('auth_token', { default: () => null })
  const user = ref<AuthUser | null>(null)

  const isLoggedIn = computed(() => Boolean(token.value))

  function setSession(newToken: string, newUser: AuthUser) {
    token.value = newToken
    user.value = newUser
  }

  function reset() {
    token.value = null
    user.value = null
  }

  return { token, user, isLoggedIn, setSession, reset }
})
