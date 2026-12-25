from ph import *
def collect(n):
 m=meta(n)
 if 'tree' in n:
  b=m['gltf']['1k']['gltf']
  dest=out/n
  return [(b,dest/(n+'.gltf'))]+[(u,dest/k) for k,u in b['include'].items() if not Path(k).is_absolute() and '..' not in Path(k).parts]
 files=[]
 for key in ['Diffuse','Rough','nor_gl']:
  opt=m[key]['1k'];b=opt.get('jpg') or opt.get('png')
  if b:files.append((b,out/n/(key+'.'+b['url'].rsplit('.',1)[1])))
 return files
jobs=[]
def loadmeta(n):jobs.extend(collect(n))
def down(t):
 b,p=t
 get(b['url'],p)
 print(p.name,p.stat().st_size,b['size'],flush=True)
 assert p.stat().st_size==b['size']
if __name__=='__main__':
 run(loadmeta,sys.argv[1:]);run(down,sorted(jobs,key=lambda t:-t[0]['size']))
