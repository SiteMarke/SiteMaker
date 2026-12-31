import sys,asyncio,glob,os
from playwright.async_api import async_playwright
S,O=sys.argv[1:3];U=sys.argv[3] if len(sys.argv)>3 else 'http://127.0.0.1:8097/tez-satu/'
async def main():
    os.makedirs(S+'/og',exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=await b.new_page(viewport={'width':1200,'height':630})
        for f in sorted(glob.glob(O+'/*.html')):
            await g.goto('file://'+os.path.abspath(f));await g.evaluate('document.fonts.ready');await g.wait_for_timeout(60);await g.screenshot(path=f'{S}/og/{os.path.basename(f)[:-5]}.jpg',type='jpeg',quality=74)
        for l,n in (('','og'),('ru/','og-ru')):
            await g.goto(U+l+'?l=1');await g.add_style_tag(content='.hdr .nav,.ha,.hp form,.mz,.qk{display:none!important}.hero{height:562px!important}.hp{width:470px!important}.hp p{font-size:20px}.hp h1{font-size:50px}');await g.wait_for_timeout(300);await g.set_viewport_size({'width':1199,'height':630});await g.wait_for_timeout(900);await g.screenshot(path=f'{S}/og/{n}.jpg',type='jpeg',quality=80,clip={'x':0,'y':0,'width':1199,'height':630})
        await g.set_viewport_size({'width':180,'height':180});await g.set_content('<style>body{margin:0;background:#fff}svg{width:180px;height:180px;display:block}</style>'+open(S+'/favicon.svg').read());await g.screenshot(path=S+'/icon-180.png');await b.close()
asyncio.run(main())
