# Peta prosedural orisinal yang dihitung langsung, tanpa foto.
import numpy as np
from PIL import Image
from pathlib import Path
p=Path(__file__).parent
rng=np.random.default_rng(738)
n=512
y,x=np.mgrid[:n,:n]/n
def noise(w,h):
 a=rng.normal(size=(h,w))
 i=x*w;j=y*h;u=i.astype(int);v=j.astype(int);i-=u;j-=v
 return (1-j)*((1-i)*a[v,u]+i*a[v,(u+1)%w])+j*((1-i)*a[(v+1)%h,u]+i*a[(v+1)%h,(u+1)%w])
def save(name,rgb,d):
 im=np.clip(np.array(rgb)*(1+d[:,:,None]),0,255).astype('uint8')
 Image.fromarray(im).save(p/(name+'.jpg'),quality=90,subsampling=0)
save('wood',[153,88,58],.046*noise(110,4)+.038*noise(320,7)+.035*np.sin(2*np.pi*(x*96+1.7*noise(9,4)+.8*noise(18,3)))+.016*noise(512,512))
save('concrete',[166,164,157],.023*noise(8,8)+.023*noise(31,31)+.037*noise(512,512))
k=69
pts=rng.random((k,k,2))*.92+.04
colors=rng.uniform(-.28,.35,(k,k));dist=np.ones(x.shape)*5;second=dist.copy();t=0
for a in range(-1,2):
 for b in range(-1,2):
  u=(x*k).astype(int)+a;v=(y*k).astype(int)+b
  px,py=pts[v%k,u%k].transpose(2,0,1)
  l=np.hypot(x*k-u-px,y*k-v-py)
  t=np.where(l<dist,colors[v%k,u%k],t)
  second=np.minimum(second,np.maximum(dist,l));dist=np.minimum(dist,l)
save('pebble',[147,138,124],t+.1-.42*np.exp(-10*(second-dist))-.14*dist+.06*noise(512,512))
