import { Hanken_Grotesk, JetBrains_Mono } from 'next/font/google'

const hanken = Hanken_Grotesk({
  variable: '--font-hanken',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})

const jetbrains = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['500'],
})

const SETTINGS_INIT = `try{(function(){
  var ce=console.error;
  console.error=function(){var a=arguments[0];if(typeof a==='string'&&a.indexOf('Encountered a script tag while rendering React component')===0)return;ce.apply(console,arguments)};
  var p=location.pathname;var m=p.match(/^\\/(sw|fr|rw|lg|ar)(\\/|$)/);var l=m?m[1]:'en';var d=document.documentElement;d.lang=l;d.dir=(l==='ar'?'rtl':'ltr');
  var raw=localStorage.getItem('eastlink:settings');var s=raw?JSON.parse(raw):{};
  var dark=s.theme==='dark'||((s.theme==='system'||!s.theme)&&matchMedia('(prefers-color-scheme: dark)').matches);
  d.classList.toggle('dark',!!dark);
  if(s.textSize==='lg')d.setAttribute('data-text-scale','lg');else if(s.textSize==='md')d.setAttribute('data-text-scale','md');else d.removeAttribute('data-text-scale');
  if(s.highContrast)d.classList.add('high-contrast');
  if(s.reducedMotion)d.classList.add('reduce-motion');
})()}catch(e){}`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" dir="ltr" className={`${hanken.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="bg-background text-on-surface" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: SETTINGS_INIT }} />
        {children}
      </body>
    </html>
  )
}
