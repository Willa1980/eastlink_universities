import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import https from 'node:https'
import http from 'node:http'
import { load } from 'cheerio'

const ROOT = process.cwd()
const UNI_TS = path.join(ROOT, 'src/data/universities.ts')
const OUT = path.join(ROOT, 'storage/scraped-universities.json')
const REPORT = path.join(ROOT, 'storage/scrape-report.json')

const args = process.argv.slice(2)
const write = args.includes('--write')
const limitArg = args.find(a => a.startsWith('--limit='))
const limit = limitArg ? Number(limitArg.split('=')[1]) : Infinity
const offsetArg = args.find(a => a.startsWith('--offset='))
const offset = offsetArg ? Number(offsetArg.split('=')[1]) : 0
const concArg = args.find(a => a.startsWith('--concurrency='))
const concurrency = concArg ? Number(concArg.split('=')[1]) : 4
const countryArg = args.find(a => a.startsWith('--country='))
const countryFilter = countryArg ? countryArg.split('=')[1].toLowerCase() : null

function norm(s){return (s||'').replace(/\s+/g,' ').trim()}
function validEmail(v){return typeof v==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && !/example|test@|wixpress|sentry/i.test(v)}
function validPhone(v){if(typeof v!=='string') return false; const d=v.replace(/\D/g,''); return d.length>=8 && d.length<=16 && v.trim().length<40 && !/[a-z]{3,}/i.test(v.replace(/ext\.?/i,''))}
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
    if(slug && name) items.push({slug,name,country,website})
  }
  return items
}

function fetchHtml(url, redirects=0){
  return new Promise((resolve) => {
    if(redirects > 4) return resolve({error:'too many redirects'})
    let parsed
    try { parsed = new URL(url) } catch { return resolve({error:'bad url'}) }
    const lib = parsed.protocol === 'http:' ? http : https
    const req = lib.get(url, {
      timeout: 15000,
      rejectUnauthorized: false,
      headers: {
        'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36 EastAfricanUniversitiesBot/1.0',
        'Accept':'text/html,application/xhtml+xml,*/*;q=0.8',
        'Accept-Language':'en-US,en;q=0.9'
      }
    }, (res) => {
      const status = res.statusCode || 0
      if([301,302,303,307,308].includes(status) && res.headers.location){
        res.resume()
        const next = absUrl(res.headers.location, url)
        if(!next) return resolve({error:`redirect bad location`})
        return resolve(fetchHtml(next, redirects+1))
      }
      if(status < 200 || status >= 300){
        res.resume()
        return resolve({error:`HTTP ${status}`})
      }
      const ct = String(res.headers['content-type']||'')
      if(!/text\/html|application\/xhtml|text\/plain/i.test(ct)){
        res.resume()
        return resolve({error:`content-type ${ct}`})
      }
      let data=''
      res.setEncoding('utf8')
      res.on('data', chunk => { data += chunk; if(data.length > 1_500_000){ req.destroy(); resolve({error:'too large'}) } })
      res.on('end', ()=> resolve({html:data, finalUrl:url}))
    })
    req.on('timeout', ()=> { req.destroy(); resolve({error:'timeout'}) })
    req.on('error', (e)=> resolve({error:String(e.message||e.code||e)}))
  })
}

function extract($, baseUrl){
  const out={}
  const email = $('a[href^="mailto:"]').map((_,el)=>$(el).attr('href')||'').get()
    .map(h=>h.replace(/^mailto:/i,'').split('?')[0].trim()).find(validEmail)
  if(email) out.email=email
  const phones = $('a[href^="tel:"]').map((_,el)=>$(el).attr('href')||'').get()
    .map(h=>decodeURIComponent(h.replace(/^tel:/i,'').trim())).filter(validPhone)
  if(phones[0]) out.phone=phones[0]
  const desc = norm($('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '')
  if(desc && desc.length > 40 && desc.length < 400 && !/just a moment|cloudflare/i.test(desc)) out.description = desc
  const logoEl = $('img[alt*="logo" i], img[src*="logo" i], .logo img, header img, .navbar-brand img, #logo img, .site-branding img').first()
  const logoSrc = logoEl.attr('src') || logoEl.attr('data-src') || ''
  const logoAbs = logoSrc ? absUrl(logoSrc, baseUrl) : null
  if(logoAbs && validUrl(logoAbs) && !/data:image/i.test(logoAbs)) out.logo = logoAbs
  const title = norm($('meta[property="og:site_name"]').attr('content') || $('title').text() || '')
  if(title) out.siteTitle = title.slice(0,120)
  const addr = norm($('[class*="address" i], [id*="address" i], address, footer .contact, .footer-contact').first().text() || '')
  if(addr && addr.length > 10 && addr.length < 220) out.address = addr
  return out
}

async function scrapeOne(item){
  let base = item.website
  if(!base) return {slug:item.slug,name:item.name,country:item.country,skipped:'no website',changes:[]}
  if(!/^https?:\/\//i.test(base)) base = 'https://' + base.replace(/^\/+/, '')
  const res = await fetchHtml(base)
  if(res.error) return {slug:item.slug,name:item.name,country:item.country,sourceUrl:base,error:res.error,changes:[`fetch failed: ${res.error}`]}
  const $ = load(res.html)
  const data = extract($, res.finalUrl || base)
  const changes=[]
  if(data.email) changes.push(`email: ${data.email}`)
  if(data.phone) changes.push(`phone: ${data.phone}`)
  if(data.logo) changes.push(`logo: ${data.logo}`)
  if(data.description) changes.push(`description found`)
  if(data.address) changes.push(`address found`)
  return {
    slug:item.slug,name:item.name,country:item.country,sourceUrl:base,finalUrl:res.finalUrl,
    lastVerified:new Date().toISOString(),
    ...data,
    contact:{ email:data.email, phone:data.phone, website:base, address:data.address },
    changes
  }
}

async function loadExisting(){
  try { return JSON.parse(await fsp.readFile(OUT,'utf8')) } catch { return [] }
}
async function saveMerged(map){
  const merged=[...map.values()]
  await fsp.mkdir(path.dirname(OUT), {recursive:true})
  await fsp.writeFile(OUT, JSON.stringify(merged,null,2))
  const summary={generatedAt:new Date().toISOString(), mergedTotal: merged.length, ok: merged.filter(r=>!r.error&&!r.skipped).length, errors: merged.filter(r=>r.error).length, withChanges: merged.filter(r=>r.changes&&r.changes.length).length}
  await fsp.writeFile(REPORT, JSON.stringify({summary, results: merged.map(r=>({slug:r.slug,name:r.name,country:r.country,sourceUrl:r.sourceUrl,changes:r.changes,error:r.error,lastVerified:r.lastVerified}))}, null, 2))
  return summary
}

async function runPool(items, n, fn){
  const out=[]; let i=0; let active=0
  return await new Promise((resolve)=>{
    const next=()=>{
      if(i>=items.length && active===0) return resolve(out)
      while(active<n && i<items.length){
        const idx=i++; active++
        Promise.resolve(fn(items[idx], idx)).then(v=>{ out[idx]=v }).catch(e=>{ out[idx]={slug:items[idx].slug,name:items[idx].name,error:String(e)} }).finally(()=>{ active--; next() })
      }
    }
    next()
  })
}

async function main(){
  const ts = await fsp.readFile(UNI_TS,'utf8')
  let items = parseUniversities(ts).filter(x=>x.website)
  if(countryFilter) items = items.filter(x => (x.country||'').toLowerCase()===countryFilter)
  const totalAll = items.length
  items = items.slice(offset, offset + limit)
  console.log(`Scraping ${items.length} universities (offset=${offset} of ${totalAll}, concurrency=${concurrency}, write=${write})`)

  const existing = await loadExisting()
  const map = new Map(existing.map(r=>[r.slug,r]))
  let done=0
  let sinceSave=0
  await runPool(items, concurrency, async (item)=>{
    const r = await scrapeOne(item)
    done++; sinceSave++
    const status = r.error ? 'ERR' : (r.changes && r.changes.length?`OK ${r.changes.length}`:'OK 0')
    console.log(`[${done}/${items.length}] ${status} - ${item.slug}${r.error?` (${String(r.error).slice(0,60)})`:''}`)
    if(write){
      map.set(r.slug, r)
      if(sinceSave >= 10){ sinceSave = 0; await saveMerged(map).catch(()=>{}) }
    }
    return r
  })

  if(write){
    const summary = await saveMerged(map)
    console.log('Saved', summary)
  } else {
    console.log('Dry run (use --write to save)')
  }
}

main().catch(e=>{ console.error(e); process.exit(1) })
