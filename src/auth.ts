import NextAuth from 'next-auth'
import { authConfig } from './auth.config'
import { findOrCreateSocialUser } from '@/lib/userStore'

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user }) {
      if (!user.email) return false
      await findOrCreateSocialUser({ name: user.name ?? '', email: user.email })
      return true
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await findOrCreateSocialUser({
          name: user.name ?? '',
          email: user.email,
        })
        token.uid = dbUser.id
        token.role = dbUser.role
      }
      return token
    },
  },
})
