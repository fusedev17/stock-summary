// Shared $fetch instance. Services call `useNuxtApp().$api`, never $fetch directly.
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const authStore = useAuthStore()

  const api = $fetch.create({
    baseURL: config.public.apiBase,
    onRequest({ options }) {
      if (authStore.token) {
        options.headers.set('Authorization', `Bearer ${authStore.token}`)
      }
    },
    onResponseError({ response }) {
      // Expired/invalid token: drop the session. Add a redirect here once a login page exists.
      if (response.status === 401) {
        authStore.reset()
      }
    },
  })

  return { provide: { api } }
})
