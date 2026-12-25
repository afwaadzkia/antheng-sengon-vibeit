from pathlib import Path
from html import escape
import json
d=Path(__file__).resolve().parent.parent/'developing'
demo='antheng-web/public-demo/'
catalog=json.loads((d/demo/'katalog.json').read_text(encoding='utf-8-sig'))
prompt=(d/'PROMPT-MASTER-WEB.md').read_text(encoding='utf-8-sig').strip()
labels=['Pintu masuk','Ambang depan','Halaman','Furnitur halaman','Teras depan','Teras belakang','Selasar','Kasir','Tangga','Ruang dalam','Interior malam','Meja kopi','Parkir','Halaman malam','Atap terpasang']
items={i['id']:(name,i) for name,i in zip(labels,catalog['images'],strict=True)}
order=['pintu','halaman','teras','indoor','indoor-malam','selasar','kasir','tangga','teras-belakang','masuk','halaman-detail','kopi','parkir','halaman-malam','atap']
cards=''
for key in order:
 label,im=items[key]
 big,small=im['sources'][-1],im['sources'][0]
 cards+=f'''<a class="shot" href="{demo}{big['src']}"><img loading="lazy" src="{demo}{small['src']}" alt="{escape(im['alt'])}" width="{small['width']}" height="{small['height']}"><strong>{label}</strong><small>{key} · {big['width']} px · {round(big['bytes']/1000)} KB</small></a>'''
pins=''.join(f'<span class="pin {style}" style="left:{100*p["uv"][0]:.4f}%;top:{100*p["uv"][1]:.4f}%">{label}</span>' for p,label,style in zip(catalog['poster']['pins'],['A','B','Kasir'],['a','b','k']))
page="""<!doctype html>
<html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Antheng Sengon · Prompt dan aset web</title>
<style>
:root{--g:#153b33;--paper:#fbf6eb;--ink:#28211d;--rule:#d8cdbb;--shade:#665747}
*{box-sizing:border-box}body{background:var(--paper);color:var(--ink);margin:0;font:16px/1.55 system-ui,sans-serif}header{background:var(--g);color:#fff5df;padding:11px 5%;text-align:center;font-size:14px}main{width:90%;max-width:1160px;margin:auto}nav,footer,.line{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:10px;border-bottom:1px solid var(--rule);padding:20px 0}nav b{font:700 23px Georgia,serif;color:var(--g)}nav small,.eyebrow{font-weight:700;text-transform:uppercase;letter-spacing:.13em;color:#84472d;font-size:12px}section{padding:clamp(22px,4vw,58px) 0}.intro{display:grid;grid-template-columns:43fr 57fr;gap:5%;align-items:center}h1,h2{color:var(--g);font:700 clamp(40px,5.2vw,76px)/1.02 Georgia,serif;letter-spacing:-.04em;margin:16px 0 24px}h2{font-size:clamp(31px,3vw,46px);margin:0}p{max-width:52ch}button,a{color:var(--g);text-underline-offset:4px}button{background:var(--g);font:inherit;color:white;padding:13px 22px;border:0;cursor:pointer;border-radius:5px;font-weight:650}button:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid #9b441b;outline-offset:5px}.actions{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;margin-top:24px}.map{position:relative}.map img,.shot img{display:block;width:100%;height:auto;aspect-ratio:4/3}.pin{position:absolute;transform:translate(-50%,-50%);color:white;background:var(--g);font-weight:bold;font-size:14px;padding:2px 7px;min-width:30px;min-height:30px;border:2px solid #fff8e6;border-radius:20px;text-align:center;box-shadow:0 2px 5px #241f1955}.b{background:#85381c}.k{background:#fad266;color:#28211d;font-size:12px;min-height:unset;border-radius:4px}figure{margin:0}figcaption,small,#note,footer{color:var(--shade);font-size:14px}figcaption{padding-top:10px}details{border-block:1px solid var(--rule);padding:16px 0}summary{cursor:pointer;font-weight:650;color:var(--g)}textarea{width:100%;height:45vh;font:14px/1.6 Consolas,monospace;margin:12px 0;border:1px solid var(--rule);padding:14px;background:#fffdf6;color:var(--ink)}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 20px;margin-top:22px}.shot{min-width:0;text-decoration:none}.shot strong,.shot small{display:block}.shot strong{padding-top:8px;font-size:18px}.shot:hover strong{text-decoration:underline}.shot img{background:#e9e0d1}.links{margin:24px 0;display:flex;gap:14px 26px;flex-wrap:wrap}footer{border-top:1px solid var(--rule);margin-bottom:30px}code{overflow-wrap:anywhere}
@media(max-width:800px){.intro{grid-template-columns:100%;gap:20px}.grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}.shot strong{font-size:16px}.shot small{font-size:12px;overflow-wrap:anywhere}}@media(max-width:470px){.grid{grid-template-columns:1fr}.actions{margin-top:12px}.pin{font-size:12px;min-width:26px;min-height:26px}.k{font-size:11px}}
</style>
<header>Simulasi · Tidak memesan tempat di warung</header>
<main><nav><b>Antheng Sengon</b><small>Pengembangan web · v10b</small></nav>
<section class="intro"><div><div class="eyebrow">Bahan kerja privat</div><h1>Prompt &amp; aset web</h1>
<p>Buka folder <code>developing</code> di agen pemrograman. Salin prompt lengkap lalu kirim untuk mulai membangun web di <code>antheng-web</code>.</p>
<div class="actions"><button type="button" id="copy">Salin prompt master</button><a href="PROMPT-MASTER-WEB.md">Buka Markdown</a></div><p id="note" role="status">Aset tersedia. Implementasi React belum dijalankan.</p>
</div><figure><div class="map"><img alt="Diorama Antheng Sengon dengan atap dibuka" src="antheng-web/public-demo/models/antheng-v10.webp" width="1600" height="1200">%%PINS%%</div><figcaption>Ilustrasi area · A halaman, B teras dan selasar. Kasir hanya patokan.</figcaption></figure></section>
<details id="full"><summary>Baca seluruh prompt dari 0 sampai 100%</summary><textarea id="prompt" aria-label="Isi prompt master" readonly>%%PROMPT%%</textarea></details>
<div class="links"><a href="README.md">Panduan folder</a><a href="antheng-web/public-demo/models/antheng-v10b.glb" download>Model GLB · 2,68 MB</a><a href="antheng-web/public-demo/models/antheng-v10.webp">Poster</a><a href="antheng-web/public-demo/scene.json">Manifest</a><a href="antheng-web/public-demo/katalog.json">Katalog</a><a href="acuan/Matriks-uji.csv">33 skenario uji</a></div>
<section><div class="line"><h2>Sudut ruang</h2><small>15 render · Klik untuk ukuran penuh</small></div><div class="grid">%%CARDS%%</div></section>
<footer><span>25 Desember 2026 · Untuk evaluasi internal tim</span><a href="antheng-web/public-demo/sketchfab/kredit.md">Kredit model dan tekstur</a></footer></main>
<script>
const box=document.getElementById('prompt'), note=document.getElementById('note')
document.getElementById('copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(box.value);note.textContent='Prompt tersalin. Tempel di agen yang dapat membaca folder developing.'}
 catch{document.getElementById('full').open=true;box.focus();box.select();note.textContent='Teks sudah dipilih. Tekan Ctrl+C atau gunakan menu Salin.'}
})
</script></html>"""
(d/'MULAI.html').write_text(page.replace('%%PINS%%',pins).replace('%%PROMPT%%',escape(prompt)).replace('%%CARDS%%',cards),encoding='utf8')
