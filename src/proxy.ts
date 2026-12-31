import { NextResponse } from 'next/server'
import NextAuth from 'next-auth'
import { authConfig } from './auth.config'
import createMiddleware from 'next-intl/middleware'
import { routing, locales } from './i18n/routing'

const intlMiddleware = createMiddleware(routing)
const { auth } = NextAuth(authConfig)

const AUTH_PAGES = ['/login', '/signup', '/forgot-password', '/reset-password']
const PRIVATE_PATHS = ['/dashboard', '/admin', '/university-admin', '/messages', '/payments', '/settings', '/id', '/apply']
const AUTH_BYPASS = process.env.AUTH_BYPASS === 'true'

function stripLocale(pathname: string): { locale?: string; rest: string } {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length > 0 && (locales as readonly string[]).includes(segments[0])) {
    return { locale: segments[0], rest: '/' + segments.slice(1).join('/') }
  }
  return { rest: pathname }
}

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth

  const { locale, rest } = stripLocale(nextUrl.pathname)
  const isAuthPage = AUTH_PAGES.some((p) => rest === p || rest.startsWith(p + '/'))
  const isPrivate = PRIVATE_PATHS.some((p) => rest === p || rest.startsWith(p + '/'))

  if (!isLoggedIn && isPrivate && !AUTH_BYPASS) {
    const loginPath = locale && locale !== routing.defaultLocale ? `/${locale}/login` : '/login'
    const url = new URL(loginPath, nextUrl)
    url.searchParams.set('next', nextUrl.pathname + nextUrl.search)
    return NextResponse.redirect(url)
  }

  if (isLoggedIn && isAuthPage) {
    const next = nextUrl.searchParams.get('next') || '/'
    const homePath = locale && locale !== routing.defaultLocale ? `/${locale}${next.startsWith('/') ? next : '/' + next}` : next
    return NextResponse.redirect(new URL(homePath, nextUrl))
  }

  const cookieLocale = req.cookies.get('NEXT_LOCALE')?.value
  if (
    locale &&
    cookieLocale &&
    cookieLocale !== locale &&
    (locales as readonly string[]).includes(cookieLocale)
  ) {
    const prefix = cookieLocale === routing.defaultLocale ? '' : `/${cookieLocale}`
    const target = new URL(`${prefix}${rest}`, nextUrl)
    target.search = nextUrl.search
    return NextResponse.redirect(target)
  }

  return intlMiddleware(req)
})

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
}
