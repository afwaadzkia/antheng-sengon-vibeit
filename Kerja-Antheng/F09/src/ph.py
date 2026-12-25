import urllib.request as req, json, sys, time, concurrent.futures as cf
from pathlib import Path
d=Path(__file__).resolve().parent.parent
out=d/'polyhaven'
def get(url,file):
 if file.exists() and file.stat().st_size>0:return file
 for i in range(3):
  try:
   assert url.startswith(('https://api.polyhaven.com/','https://dl.polyhaven.org/','https://api.sketchfab.com/','https://dl.polyhaven.com/','https://cdn.polyhaven.com/')),url
   with req.urlopen(req.Request(url,headers={'User-Agent':'AnthengPrivateArt/1.0'}),timeout=40) as z:
    data=z.read()
    if z.headers.get('content-length'):assert int(z.headers['content-length'])==len(data)
    file.parent.mkdir(exist_ok=True,parents=True)
    file.write_bytes(data);return file
  except Exception as e:
   if i==2:raise
   time.sleep(i+1)
def meta(n):
 if len(n)==32:
  file=d/'sketchfab'/(n+'.json')
  if not file.exists():
   o=json.loads(req.urlopen(req.Request('https://api.sketchfab.com/v3/models/'+n,headers={'User-Agent':'AnthengPrivateArt/1.0'}),timeout=20).read())
   summary=dict(judul=o['name'],oleh=o['user']['displayName'],url=o['viewerUrl'],license=o['license']['url'],segitiga=o['faceCount'])
   file.write_text(json.dumps(summary,indent=2))
   print(summary,flush=True)
  return
 m=json.loads(get('https://api.polyhaven.com/files/'+n,out/(n+'.json')).read_bytes())
 print(n,list(m.keys()),flush=True)
 return m
def run(fn,ls):
 with cf.ThreadPoolExecutor(5) as pool:
  jobs=[pool.submit(fn,q) for q in ls]
  for j in jobs:
   try:j.result()
   except Exception as e:print('ERROR',e,flush=True)
if __name__=='__main__':run(meta,sys.argv[1:])
