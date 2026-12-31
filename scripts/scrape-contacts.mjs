import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import https from 'node:https'
import http from 'node:http'
import { load } from 'cheerio'

const ROOT = process.cwd()
const UNI_TS = path.join(ROOT, 'src/data/universities.ts')
const OUT = path.join(ROOT, 'storage/scraped-contacts.json')
const REPORT = path.join(ROOT, 'storage/scraped-contacts-report.json')
const args = process.argv.slice(2)
const write = args.includes('--write')
const limitArg = args.find(a=>a.startsWith('--limit='))
const limit = limitArg ? Number(limitArg.split('=')[1]) : Infinity
const concArg = args.find(a=>a.startsWith('--concurrency='))
const concurrency = concArg ? Number(concArg.split('=')[1]) : 6

function norm(s){return (s||'').replace(/\s+/g,' ').trim()}
function validEmail(v){return typeof v==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && !/example|test@|wixpress|sentry|noreply|no-reply|donotreply|wordpress|godaddy|w3\.org/i.test(v)}
function validPhone(v){if(typeof v!=='string') return false; const t=v.trim(); const d=t.replace(/\D/g,''); return d.length>=8 && d.length<=16 && t.length<45 && !/[a-z]{3,}/i.test(t.replace(/ext\.?|fax/ig,'')) }
function validUrl(v){return typeof v==='string' && /^https?:\/\/.+/i.test(v.trim())}
function absUrl(u, base){try{ return new URL(u, base).href }catch{return null}}

function parseUniversities(ts){
  const blocks = ts.split(/\n  \{\n/).slice(1)
  const items=[]
  for(const b of blocks){
    const slug = b.match(/slug:\s*'([^']+)'/)?.[1]
    const name = b.match(/name:\s*'([^']+)'/)?.[1]
    const country = b.match(/country:\s*'([^']+)'/)?.[1]
    const website = b.match(/website:\s*'([^']+)'/)?.[1] || b.match(/contact:\s*\{[^}]*website:\s*'([^']+)'/)?.[1]
    const email = b.match(/email:\s*'([^']+)'/)?.[1]
    const phone = b.match(/phone:\s*'([^']+)'/)?.[1]
    if(slug && name) items.push({slug,name,country,website,email,phone})
  }
  return items
}

function fetchHtml(url, redirects=0){
  return new Promise((resolve) => {
    if(redirects > 4) return resolve({error:'too many redirects'})
    let parsed; try { parsed = new URL(url) } catch { return resolve({error:'bad url'}) }
    const lib = parsed.protocol === 'http:' ? http : https
    const req = lib.get(url, { timeout:12000, rejectUnauthorized:false, headers:{ 'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36', 'Accept':'text/html,application/xhtml+xml,*/*;q=0.8','Accept-Language':'en-US,en;q=0.9' } }, (res)=>{
      const status=res.statusCode||0
      if([301,302,303,307,308].includes(status) && res.headers.location){ res.resume(); const next=absUrl(res.headers.location,url); if(!next) return resolve({error:'redirect bad location'}); return resolve(fetchHtml(next, redirects+1)) }
      if(status<200||status>=300){ res.resume(); return resolve({error:`HTTP ${status}`}) }
      const ct=String(res.headers['content-type']||'')
      if(!/text\/html|application\/xhtml|text\/plain/i.test(ct)){ res.resume(); return resolve({error:`content-type ${ct}`}) }
      let data=''; res.setEncoding('utf8')
      res.on('data', chunk=>{ data+=chunk; if(data.length>1_000_000){ req.destroy(); resolve({error:'too large'}) } })
      res.on('end', ()=>resolve({html:data, finalUrl:url}))
    })
    req.on('timeout', ()=>{ req.destroy(); resolve({error:'timeout'}) })
    req.on('error', (e)=> resolve({error:String(e.message||e.code||e)}))
  })
}

function extract($, baseUrl){
  const out={ emails:[], phones:[] }
  $('a[href^="mailto:"]').each((_,el)=>{
    const h=($(el).attr('href')||'').replace(/^mailto:/i,'').split('?')[0].trim()
    if(validEmail(h)) out.emails.push(h.toLowerCase())
  })
  const text = $.root().text()
  const mailMatches = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig) || []
  for(const m of mailMatches){ if(validEmail(m)) out.emails.push(m.toLowerCase()) }
  $('a[href^="tel:"]').each((_,el)=>{
    const h=decodeURIComponent(($(el).attr('href')||'').replace(/^tel:/i,'').trim())
    if(validPhone(h)) out.phones.push(h)
  })
  const phoneMatches = text.match(/(?:\+\d{1,3}[\s().-]{0,2})?(?:\(?\d{2,4}\)?[\s().-]{0,2})\d{3,4}[\s().-]?\d{3,4}/g) || []
  for(const m of phoneMatches){ const t=m.trim(); if(validPhone(t) && /(?:\+|0)/.test(t)) out.phones.push(t) }
  out.emails=[...new Set(out.emails)]
  out.phones=[...new Set(out.phones.map(p=>p.replace(/\s+/g,' ').trim()))]
  const logoEl = $('img[alt*="logo" i], img[src*="logo" i], .logo img, header img, .navbar-brand img, #logo img, .site-branding img').first()
  const logoSrc = logoEl.attr('src') || logoEl.attr('data-src') || ''
  const logoAbs = logoSrc ? absUrl(logoSrc, baseUrl) : null
  if(logoAbs && validUrl(logoAbs) && !/data:image/i.test(logoAbs)) out.logo = logoAbs
  return out
}

function pickBestEmail(emails){
  const score=(e)=>{ let s=0; if(/^(info|admissions?|enquiries?|enquiry|contact|registrar|admin|reception|office|vc|principal|dean|secretary)@/i.test(e)) s+=5; if(/admission|registrar|info|contact|enquir/i.test(e)) s+=2; if(/support|help|sales|marketing|webmaster|privacy|abuse|career|jobs/i.test(e)) s-=3; return s }
  return emails.slice().sort((a,b)=>score(b)-score(a))[0] || null
}
function pickBestPhone(phones){
  return phones.slice().sort((a,b)=> (b.startsWith('+')?1:0)-(a.startsWith('+')?1:0) || b.replace(/\D/g,'').length - a.replace(/\D/g,'').length)[0] || null
}

async function scrapeOne(item){
  let base=item.website
  if(!base) return {slug:item.slug,name:item.name,country:item.country,skipped:'no website'}
  if(!/^https?:\/\//i.test(base)) base='https://' + base.replace(/^\/+/, '')
  const candidates=[base]
  for(const p of ['/contact','/contact-us','/contacts','/about','/about-us','/admissions','/contact.html','/about.html','/en/contact','/en/contact-us']){
    const u=absUrl(p, base); if(u && !candidates.includes(u)) candidates.push(u)
  }
  const found={emails:[], phones:[], logo:null, pages:[]}
  for(const url of candidates.slice(0,6)){
    const res = await fetchHtml(url)
    if(res.error || !res.html) continue
    const $ = load(res.html)
    const data = extract($, res.finalUrl || url)
    if(data.emails.length || data.phones.length || data.logo){
      found.pages.push(url)
      for(const e of data.emails) if(!found.emails.includes(e)) found.emails.push(e)
      for(const p of data.phones) if(!found.phones.includes(p)) found.phones.push(p)
      if(!found.logo && data.logo) found.logo=data.logo
    }
    if(found.emails.length && found.phones.length) break
  }
  const email = pickBestEmail(found.emails)
  const phone = pickBestPhone(found.phones)
  const changes=[]
  if(email && email !== (item.email||'').toLowerCase()) changes.push(`email: ${email}`)
  if(phone && phone !== item.phone) changes.push(`phone: ${phone}`)
  if(found.logo) changes.push('logo found')
  return { slug:item.slug,name:item.name,country:item.country,sourceUrl:base,email,phone,logo:found.logo||undefined,pagesTried:candidates.slice(0,6).length,pagesHit:found.pages,lastVerified:new Date().toISOString(),changes, allEmails:found.emails.slice(0,5), allPhones:found.phones.slice(0,5) }
}

async function save(results){
  await fsp.mkdir(path.dirname(OUT),{recursive:true})
  const withEmail = results.filter(r=>r && r.email).length
  const withPhone = results.filter(r=>r && r.phone).length
  const summary={generatedAt:new Date().toISOString(), total:results.length, withEmail, withPhone, withAny:results.filter(r=>r && (r.email||r.phone)).length}
  await fsp.writeFile(OUT, JSON.stringify(results.filter(Boolean),null,2))
  await fsp.writeFile(REPORT, JSON.stringify({summary, results:results.filter(Boolean)}, null, 2))
  return summary
}

async function runPool(items,n,fn){
  const out=[]; let i=0; let active=0; let sinceSave=0
  return await new Promise((resolve)=>{
    const next=()=>{
      if(i>=items.length && active===0) return resolve(out)
      while(active<n && i<items.length){ const idx=i++; active++; Promise.resolve(fn(items[idx],idx)).then(async v=>{ out[idx]=v; sinceSave++; if(write && sinceSave>=10){ sinceSave=0; await save(out).catch(()=>{}) } }).catch(e=>out[idx]={slug:items[idx].slug,error:String(e)}).finally(()=>{active--; next()}) }
    }; next()
  })
}

async function main(){
  const ts = await fsp.readFile(UNI_TS,'utf8')
  let items = parseUniversities(ts).filter(x=>x.website && (!validEmail(x.email) || !validPhone(x.phone)))
  items = items.slice(0, limit)
  console.log(`Contact scrape for ${items.length} universities missing email/phone (concurrency=${concurrency}, write=${write})`)
  const results = await runPool(items, concurrency, async (item, idx)=>{
    const r = await scrapeOne(item)
    const status = r.error ? 'ERR' : (r.changes?.length ? `OK ${r.changes.length}` : 'OK 0')
    console.log(`[${idx+1}/${items.length}] ${status} - ${item.slug}${r.error?` (${String(r.error).slice(0,50)})`:''}`)
    return r
  })
  const summary = write ? await save(results) : {total:results.length, withEmail:results.filter(r=>r.email).length, withPhone:results.filter(r=>r.phone).length}
  console.log('Summary', summary)
}
main().catch(e=>{ console.error(e); process.exit(1) })
