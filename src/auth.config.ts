import type { NextAuthConfig } from 'next-auth'
import Google from 'next-auth/providers/google'
import Facebook from 'next-auth/providers/facebook'
import LinkedIn from 'next-auth/providers/linkedin'
import Credentials from 'next-auth/providers/credentials'
import { findUserByEmail, verifyPassword } from './lib/userStore'

export const authConfig = {
  trustHost: true,
  providers: [
    Google,
    Facebook,
    LinkedIn,
    Credentials({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const email = String(credentials.email).trim().toLowerCase()
        const password = String(credentials.password)
        const user = await findUserByEmail(email)
        if (!user?.passwordHash) return null
        const valid = await verifyPassword(password, user.passwordHash)
        if (!valid) return null
        return { id: user.id, name: user.name, email: user.email, role: user.role }
      },
    }),
  ],
  pages: { signIn: '/login' },
  session: { strategy: 'jwt' },
  callbacks: {
    session: ({ session, token }) => {
      if (session.user) {
        session.user.id = (token.uid as string) ?? (token.sub as string) ?? ''
        ;(session.user as { role?: string; universityId?: string }).role = (token.role as 'student' | 'university_admin' | 'admin') ?? 'student'
        ;(session.user as { role?: string; universityId?: string }).universityId = (token.universityId as string) ?? undefined
      }
      return session
    },
    jwt: ({ token, user }) => {
      if (user) {
        token.uid = user.id
        token.role = (user as { role?: string }).role || 'student'
        token.universityId = (user as { universityId?: string }).universityId
      }
      return token
    },
  },
} satisfies NextAuthConfig
