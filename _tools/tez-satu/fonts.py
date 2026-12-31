# шрифты: только нужные буквы (казахские и русские) и знак тенге
import subprocess,os,sys
B=sys.argv[1] if len(sys.argv)>1 else 'node_modules/@fontsource-variable/';O=sys.argv[2] if len(sys.argv)>2 else 'site/a/'
KK='U+0492-0493,U+049A-049B,U+04A2-04A3,U+04AE-04B1,U+04BA-04BB,U+04D8-04D9,U+04E8-04E9'
for f,n in (('golos-text','golos'),('montserrat','mont')):
    for s,k,u in (('latin','la','U+0020-007E,U+00A0,U+00AB,U+00BB,U+00B2,U+00D7,U+00A9,U+2013,U+2014,U+2026'),('cyrillic','cy','U+0400-045F,U+0490-0491,U+2116'),('cyrillic-ext','kk',KK),('latin-ext','tg','U+20B8')):
        src=f'{B}{f}/files/{f}-{s}-wght-normal.woff2';o=f'{O}{n}-{k}.woff2'
        subprocess.run(['pyftsubset',src,f'--unicodes={u}','--flavor=woff2','--layout-features=*',f'--output-file={o}'],check=True)
        from fontTools.ttLib import TTFont
        print(n,k,os.path.getsize(o),len(TTFont(o).getBestCmap()))
