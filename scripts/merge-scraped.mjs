import fs from 'node:fs'
const scrapedPath='storage/scraped-universities.json'
const uniPath='src/data/universities.ts'
const scraped=JSON.parse(fs.readFileSync(scrapedPath,'utf8'))
let src=fs.readFileSync(uniPath,'utf8')
function validEmail(v){return typeof v==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && !v.includes('example')}
function validPhone(v){if(typeof v!=='string') return false; const d=v.replace(/\D/g,''); return d.length>=8 && d.length<=16 && v.trim().length<40 && !/[a-z]{3,}/i.test(v.replace(/ext\.?/i,''))}
function validUrl(v){return typeof v==='string' && /^https?:\/\/.+/i.test(v.trim())}
let changed=0
for(const item of scraped){
  if(!item.slug || item.error) continue
  const slugIdx=src.indexOf(`slug: '${item.slug}'`)
  if(slugIdx===-1) continue
  const blockStart=src.lastIndexOf('\n  {', slugIdx)
  const nextBlock=src.indexOf('\n  {', slugIdx)
  const blockEnd=nextBlock===-1?src.length:nextBlock
  let block=src.slice(blockStart, blockEnd)
  const original=block
  const email=validEmail(item.email)?item.email.trim():null
  const phone=validPhone(item.phone)?item.phone.trim():null
  const logo=validUrl(item.logo)?item.logo.trim():null
  const website=validUrl(item?.contact?.website)?item.contact.website.trim():(validUrl(item.sourceUrl)?item.sourceUrl.trim():null)
  const description = (typeof item.description==='string' && item.description.length>50 && item.description.length<350 && !/just a moment|cloudflare|enable javascript/i.test(item.description)) ? item.description.trim().replace(/'/g,"\\'") : null

  if(logo){
    if(/logo:\s*'[^']*'/.test(block)) block=block.replace(/logo:\s*'[^']*'/, `logo: '${logo.replace(/'/g,"\\'")}'`)
    else block=block.replace(/(slug: '[^']+',)/, `$1\n    logo: '${logo.replace(/'/g,"\\'")}',`)
  }
  if(description){
    // only replace very short/generic descriptions? keep safe: skip if existing is long
    const dm = block.match(/description:\s*'([\s\S]*?)',\n/)
    if(dm && dm[1].length < 80) block = block.replace(dm[0], `description: '${description}',\n`)
  }
  if(email || phone || website){
    const contactRe=/contact:\s*\{([^}]*)\}/
    const m=block.match(contactRe)
    if(m){
      let inner=m[1]
      const setField=(key,val)=>{ if(!val) return; const re=new RegExp(`${key}:\\s*'[^']*'`); if(re.test(inner)) inner=inner.replace(re, `${key}: '${val.replace(/'/g,"\\'")}'`); else inner=inner.trimEnd() + (inner.trim()? ', ':' ') + `${key}: '${val.replace(/'/g,"\\'")}' ` }
      if(website && !/website:\s*'[^']*'/.test(inner)) setField('website', website)
      setField('email', email); setField('phone', phone)
      block=block.replace(contactRe, `contact: {${inner}}`)
    } else {
      const parts=[email?`email: '${email}'`:null, phone?`phone: '${phone}'`:null, website?`website: '${website}'`:null].filter(Boolean)
      if(parts.length) block=block.replace(/(slug: '[^']+',)/, `$1\n    contact: { ${parts.join(', ')} },`)
    }
  }
  if(block!==original){ src=src.slice(0,blockStart)+block+src.slice(blockEnd); changed++; console.log('updated', item.slug) }
}
fs.writeFileSync(uniPath, src)
console.log('total updated', changed)
