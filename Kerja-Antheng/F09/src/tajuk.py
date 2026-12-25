"""LOD dari geometri Poly Haven asli untuk cabang, batang, dan helai. Mempertahankan koordinat UV sumber."""
from pohon_data import *
import sys
def comp(pt,f):
 roots=np.arange(len(pt),dtype=np.int32)
 for i in range(14):
  m=roots[f].min(1)
  for j in range(3):np.minimum.at(roots,f[:,j],m)
  new=roots[roots]
  if np.array_equal(new,roots) and not np.any(np.ptp(roots[f],axis=1)):break
  roots=new
 return roots
def pack(pt,uv,f):
 j,t=np.unique(f.ravel(),return_inverse=True)
 return pt[j],uv[j],t.reshape(-1,3)
def grid(pt,uv,f,size,detail):
 if size==0:return pt,uv,f
 ids=np.floor(pt/size+.5).astype(np.int64)
 key=ids[:,0]*100000000+ids[:,1]*10000+ids[:,2]
 j,i,t=np.unique(key,return_index=True,return_inverse=True)
 tri=t[f];tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]
 if detail:
  a=np.array([np.bincount(t,weights=pt[:,k]) for k in range(3)]).T/np.bincount(t)[:,None]
 else:a=pt[i]
 return pack(a,uv[i],tri)
def build(n):
 print(n,flush=True)
 jac=n=='jacaranda_tree'
 for name,pt,uv,f in arrays(n):
  k='leaves' if 'leaves' in name else 'branches' if 'branches' in name else 'trunk'
  if k=='leaves':
   groups=comp(pt,f)
   rng=np.random.default_rng(421)
   uniq,cnt=np.unique(groups,return_counts=True)
   print('leaf groups',len(uniq),np.percentile(cnt,[0,25,50,99,100]),flush=True)
   ratio=rng.uniform(size=len(pt))
   center=np.stack([np.bincount(groups,weights=pt[:,j],minlength=len(pt))[uniq] for j in range(3)],1)/cnt[:,None]
   ctr=np.zeros_like(pt);ctr[uniq]=center
  for level in ['master','web']:
   web=level=='web'
   if k=='leaves':
    rate=(3100 if web else 555000 if jac else 380000)/len(f)
    chosen=ratio[groups[f[:,0]]]<rate
    factor=(10.3 if jac else 8.2) if web else (2.31 if jac else 2.4)
    full=ctr[groups]+(pt-ctr[groups])*factor
    a,b,c=pack(full,uv,f[chosen])
   else:
    if k=='trunk':size=(.51 if jac else .132) if web else (.062 if jac else 0)
    else:size=(.57 if jac else .12) if web else (.073 if jac else .008)
    a,b,c=grid(pt,uv,f,size,True)
   a=a[:,[0,2,1]].copy();a[:,1]*=-1
   b=b.copy();b[:,1]=1-b[:,1]
   print(name,level,len(a),len(c),a.min(0),a.max(0),flush=True)
   np.savez(base/n/(k+'_'+level+'.npz'),co=a.astype('f'),uv=b.astype('f'),tri=c.astype('i'),name=name)
if __name__=='__main__':
 for n in sys.argv[1:]:build(n)
