import fs from 'node:fs'
const contactsPath='storage/scraped-contacts.json'
const uniPath='src/data/universities.ts'
if(!fs.existsSync(contactsPath)){ console.log('no scraped-contacts.json yet'); process.exit(0) }
const contacts=JSON.parse(fs.readFileSync(contactsPath,'utf8'))
let src=fs.readFileSync(uniPath,'utf8')
function validEmail(v){return typeof v==='string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) && !/example|test@|wixpress|sentry|noreply|no-reply|donotreply/i.test(v)}
function validPhone(v){if(typeof v!=='string') return false; const t=v.trim(); const d=t.replace(/\D/g,''); return d.length>=8 && d.length<=16 && t.length<40}
let changed=0, filledEmail=0, filledPhone=0
for(const item of contacts){
  if(!item.slug) continue
  const email=validEmail(item.email)?item.email.trim():null
  const phone=validPhone(item.phone)?item.phone.trim():null
  if(!email && !phone) continue
  const slugIdx=src.indexOf(`slug: '${item.slug}'`)
  if(slugIdx===-1) continue
  const blockStart=src.lastIndexOf('\n  {', slugIdx)
  const nextBlock=src.indexOf('\n  {', slugIdx)
  const blockEnd=nextBlock===-1?src.length:nextBlock
  let block=src.slice(blockStart, blockEnd)
  const original=block
  const hasEmail=/email:\s*'[^']+'/.test(block)
  const hasPhone=/phone:\s*'[^']+'/.test(block)
  const contactRe=/contact:\s*\{([^}]*)\}/
  const m=block.match(contactRe)
  if(m){
    let inner=m[1]
    const setField=(key,val)=>{ if(!val) return; const re=new RegExp(`${key}:\\s*'[^']*'`); if(re.test(inner)) inner=inner.replace(re, `${key}: '${val.replace(/'/g,"\\'")}'`); else inner=inner.trimEnd() + (inner.trim()? ', ':' ') + `${key}: '${val.replace(/'/g,"\\'")}' ` }
    if(email && !hasEmail){ setField('email', email); filledEmail++ }
    if(phone && !hasPhone){ setField('phone', phone); filledPhone++ }
    block=block.replace(contactRe, `contact: {${inner}}`)
  } else {
    const parts=[email?`email: '${email}'`:null, phone?`phone: '${phone}'`:null].filter(Boolean)
    if(parts.length){ block=block.replace(/(slug: '[^']+',)/, `$1\n    contact: { ${parts.join(', ')} },`); if(email) filledEmail++; if(phone) filledPhone++; }
  }
  if(block!==original){ src=src.slice(0,blockStart)+block+src.slice(blockEnd); changed++; console.log('updated', item.slug) }
}
fs.writeFileSync(uniPath, src)
console.log(`total updated ${changed} (filledEmail ${filledEmail}, filledPhone ${filledPhone})`)
