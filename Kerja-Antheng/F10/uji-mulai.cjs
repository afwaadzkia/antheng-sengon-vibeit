const { chromium }=require('playwright')
const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict')
const d=path.resolve(__dirname,'../developing'), doc=fs.readFileSync(path.join(d,'PROMPT-MASTER-WEB.md'),'utf8').trim().replace(/\r\n/g,'\n')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const report={versi:b.version(),pemilik:'Codex',waktu:new Date().toISOString(),berkas:'developing/MULAI.html',uji:[]}
for(const width of [320,390,768,1440]){
const p=await b.newPage({viewport:{width,height:width===1440?920:844}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('requestfailed',req=>errors.push(req.url()))
await p.route(/^https?:/,r=>r.abort())
await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async txt=>{if(innerWidth===320)throw Error('ditolak');window.__salin=txt}}}))
await p.goto(url.pathToFileURL(path.join(d,'MULAI.html')).href)
await p.evaluate(()=>Promise.all([...document.images].map(img=>{img.loading='eager';return img.decode()})))
const links=await p.locator('a').evaluateAll(e=>e.map(a=>a.href))
for(const link of links){assert(link.startsWith('file:'));assert(fs.existsSync(url.fileURLToPath(link)))}
assert.equal(await p.locator('textarea').inputValue(),doc)
assert.equal(await p.locator('img').count(),16)
const check=await p.evaluate(()=>{
const rects=[...document.querySelectorAll('.pin')].map(el=>el.getBoundingClientRect())
return {lebar:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,tumpuk:rects.some((a,i)=>rects.some((b,j)=>i!==j && a.right>b.left && a.left<b.right && a.bottom>b.top && a.top<b.bottom))}
})
assert(!check.overflow && !check.tumpuk)
if(width===390||width===1440)await p.screenshot({path:path.join(__dirname,'mulai-'+width+'.png')})
await p.getByRole('button',{name:'Salin prompt master'}).click()
if(width===320){await p.locator('details[open]').waitFor({timeout:2000});assert.equal(await p.locator('textarea').evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd)),doc)}
else {assert.equal(await p.evaluate(()=>window.__salin),doc)}
assert.deepEqual(errors,[])
report.uji.push({...check,gambar:16,tautan:links.length,salin:width===320?'seleksi manual saat ditolak':'isi cocok pada clipboard tiruan'})
await p.close()
}
console.log(report)
fs.writeFileSync(path.join(__dirname,'hasil-mulai.json'),JSON.stringify(report,null,2))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
