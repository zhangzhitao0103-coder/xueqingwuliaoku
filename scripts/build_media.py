"""将 Excel 内嵌图片批量压缩为网页用图。

用法：
  1. unzip -o 【高中】全科学情物料库.xlsx 'xl/media/*' -d /tmp/xq
  2. python3 scripts/build_media.py /tmp/xq/xl/media site/media
输出 site/media/full/*.jpg（高清，长边 ≤3200，超大图 ≤5200）与 site/media/thumb/*.webp（宽 640），
并写出 scripts/media_dims.json 供 build_data.py 读取图片尺寸。
"""
from PIL import Image
import os, sys, json
from concurrent.futures import ProcessPoolExecutor
Image.MAX_IMAGE_PIXELS=None
SRC=sys.argv[1]; DST=sys.argv[2]
def flat(im):
    if im.mode in ('RGBA','LA','P'):
        im=im.convert('RGBA'); bg=Image.new('RGB',im.size,(255,255,255)); bg.paste(im,mask=im.split()[3]); return bg
    return im.convert('RGB')
def do(f):
    im=flat(Image.open(os.path.join(SRC,f)))
    w,h=im.size; base=os.path.splitext(f)[0]
    lim=5200 if max(w,h)>6000 else 3200
    s=min(1,lim/max(w,h)); full=im.resize((round(w*s),round(h*s)),Image.LANCZOS) if s<1 else im
    full.save(f"{DST}/full/{base}.jpg",quality=86,optimize=True,progressive=True)
    tw=640; ts=min(1,tw/w); th=im.resize((round(w*ts),round(h*ts)),Image.LANCZOS)
    th.save(f"{DST}/thumb/{base}.webp",quality=78,method=5)
    return base,[w,h],full.size
if __name__=='__main__':
    fs=sorted(os.listdir(SRC))
    with ProcessPoolExecutor(4) as ex: res=list(ex.map(do,fs))
    json.dump({b:{'orig':o,'full':list(fu)} for b,o,fu in res},open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "media_dims.json"), "w"))
    print('done',len(res))
