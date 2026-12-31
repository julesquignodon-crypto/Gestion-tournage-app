#!/usr/bin/env python3
"""Lance les contrôles : python3 controles.py chemin/index.html   (nécessite : pip install playwright)"""
import asyncio,sys,pathlib
from playwright.async_api import async_playwright
async def main(p):
    js=(pathlib.Path(__file__).parent/'controles.js').read_text(encoding='utf8')
    js=js[js.index('async()=>'):]
    async with async_playwright() as w:
        b=await w.chromium.launch(); c=await b.new_context(viewport={'width':1440,'height':900},locale='fr-FR',timezone_id='Europe/Paris'); pg=await c.new_page(); err=[]
        pg.on('pageerror',lambda e:err.append(str(e)[:300]))
        await pg.goto(pathlib.Path(p).resolve().as_uri()); await pg.wait_for_timeout(1500)
        R=await pg.evaluate(js); await b.close()
    ko=0
    for n,a,x in R:
        ok=a==x or (isinstance(a,(int,float)) and isinstance(x,(int,float)) and not isinstance(a,bool) and abs(a-x)<.011); ko+=not ok
        print('OK ' if ok else 'KO ',n,'' if ok else f'-> obtenu {a!r}, attendu {x!r}')
    print(f'\n{len(R)-ko}/{len(R)} contrôles réussis',('· erreurs de page : '+str(err)) if err else ''); return 1 if ko or err else 0
sys.exit(asyncio.run(main(sys.argv[1])))
