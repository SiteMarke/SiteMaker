# шрифты: заголовки и цены Source Serif 4 (строгая антиква, крупный кегль), текст Golos Text 400–700. Источник: npm-пакеты @fontsource-variable
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
import io, os
B='fonts/node_modules/@fontsource-variable/'
def make(src,out,limits,uni):
    f=instancer.instantiateVariableFont(TTFont(src),limits); f.flavor=None; b=io.BytesIO(); f.save(b); b.seek(0); f=TTFont(b); have=set(f.getBestCmap())
    o=subset.Options(); o.flavor='woff2'; o.layout_features=['kern','liga','calt','ccmp','locl','mark','mkmk','lnum','tnum']; s=subset.Subsetter(o); s.populate(unicodes=uni); s.subset(f); f.flavor='woff2'; f.save(out); print(out,os.path.getsize(out),'нет:',''.join(chr(u) for u in uni if u not in have))
cy=[*range(0x400,0x460),0x490,0x491,0x4B0,0x4B1,0x2116,0x301]; la=[*range(0x20,0x7F),0xA0,0xA9,0xAB,0xBB,0xB0,0xB2,0xB7,0xD7,0x2013,0x2014,0x2018,0x2019,0x201C,0x201D,0x201E,0x2026,0x2212]; kk=[ord(c) for c in 'ӘәҒғҚқҢңӨөҮүҺһ']
S='source-serif-4/files/source-serif-4'
if __name__=='__main__':
    for n,p,ax,lim in (('se',S,'opsz',{'opsz':44,'wght':(400,600)}),('go','golos-text/files/golos-text','wght',{'wght':(400,700)})):
        for k,sub,u in (('cy','cyrillic',cy),('kk','cyrillic-ext',kk),('la','latin',la),('tg','latin-ext',[0x20B8])): make(f'{B}{p}-{sub}-{ax}-normal.woff2',f'static/f/{n}-{k}.woff2',lim,u)
