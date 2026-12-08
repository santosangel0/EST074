# Inspeção no navegador: screenshots estáveis de cada slide + frames da passagem + console
# uso: python shoot.py <saida_dir> [w h]
import sys, os, asyncio
from playwright.async_api import async_playwright

OUT = sys.argv[1]
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1920
H = int(sys.argv[3]) if len(sys.argv) > 3 else 1080
URL = "http://127.0.0.1:8765/index.html"
os.makedirs(OUT, exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        pg = await b.new_page(viewport={"width": W, "height": H})
        logs = []
        pg.on("console", lambda m: logs.append(f"{m.type}: {m.text}"))
        pg.on("pageerror", lambda e: logs.append(f"pageerror: {e}"))
        await pg.goto(URL)
        await pg.wait_for_timeout(3500)
        fonts = await pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family+' '+f.weight)")
        print("fonts loaded:", sorted(set(fonts)))
        for i in range(12):
            if i > 0:
                await pg.keyboard.press("ArrowRight")
                # meio da passagem e primeiro frame do destino
                if i in (1, 6):
                    await pg.wait_for_timeout(330)
                    await pg.screenshot(path=f"{OUT}/t{i+1:02d}_mid.png")
                    await pg.wait_for_timeout(420)
                    await pg.screenshot(path=f"{OUT}/t{i+1:02d}_empty.png")
                    await pg.wait_for_timeout(500)
                    await pg.screenshot(path=f"{OUT}/t{i+1:02d}_entering.png")
                await pg.wait_for_timeout(3600)
            await pg.screenshot(path=f"{OUT}/s{i+1:02d}.png")
            ov = await pg.evaluate("""() => { const s=[...document.querySelectorAll('.slide.on')]; const r=[];
               s.forEach(sl=>sl.querySelectorAll('*').forEach(e=>{ const b=e.getBoundingClientRect(); const st=document.getElementById('stage').getBoundingClientRect();
                 if(b.width&&(b.right>st.right+1||b.bottom>st.bottom-40*(st.height/1080))) r.push(e.tagName+'.'+(e.className.baseVal??e.className)+' '+Math.round(b.right)+'x'+Math.round(b.bottom)); })); return r.slice(0,8); }""")
            stable = await pg.evaluate("document.querySelector('.slide.on').classList.contains('stable')")
            print(f"slide {i+1}: stable={stable} overflow={ov}")
        print("\n".join(logs) or "console: clean")
        await b.close()

asyncio.run(main())
