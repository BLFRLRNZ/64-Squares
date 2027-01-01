import os
os.environ.setdefault('DRJIT_LIBLLVM_PATH','/usr/lib/x86_64-linux-gnu/libLLVM.so.20.1')
import mitsuba as mi,numpy as np
mi.set_variant('llvm_ad_rgb');mi.set_log_level(mi.LogLevel.Error)
from mitsuba import ScalarTransform4f as T
rgb=lambda c:{'type':'rgb','value':list(c)}
def lin(h):
    c=np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]);return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).tolist()
def camera(el,w,h,cz,larg,spp,rf='gaussian'):
    e=np.radians(el);t=np.array([0,0,cz]);d=np.array([0,-np.cos(e),np.sin(e)]);s=larg/2 if w>=h else larg/2
    return {'type':'orthographic','near_clip':.01,'far_clip':100,'to_world':T().look_at(origin=(t+d*10).tolist(),target=t.tolist(),up=[0,0,1])@T().scale([s,s,1]),'film':{'type':'hdrfilm','width':w,'height':h,'pixel_format':'rgba','rfilter':{'type':rf}},'sampler':{'type':'independent','sample_count':spp}}
def pannello(o,t,sx,sy,rad):return {'type':'rectangle','to_world':T().look_at(origin=o,target=t,up=[0,0,1])@T().scale([sx,sy,1]),'emitter':{'type':'area','radiance':rgb(rad)}}
def srgb(x):x=np.clip(x,0,1);return np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055)
