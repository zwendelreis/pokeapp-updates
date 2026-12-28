from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server,threading,functools
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(Path(__file__).resolve().parents[1]/"dist")))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('POKEAPP_BROWSER',"chromium"),args=['--no-sandbox','--disable-gpu','--single-process','--no-zygote','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':382,'height':734},is_mobile=True,device_scale_factor=1)
 page.on("pageerror",lambda e:print("ERROR",e,flush=True))
 page.add_init_script('window.AndroidAlbum={systemTheme:v=>{},oledMode:v=>{}}')
 page.goto(base+'meus-albuns.html#search')
 page.wait_for_timeout(850)
 page.set_default_timeout(3000)
 def select(n):
  page.evaluate("""n=>{selections.clear(); for(const box of [...document.querySelectorAll('#catalogGrid input[type=checkbox]')].slice(0,n)){box.checked=true;box.dispatchEvent(new Event('change'))}renderSelection()}""",n)
  page.wait_for_selector('#actions22')
 select(1)
 for width in (320,360,375,382,412,480):
  page.set_viewport_size({'width':width,'height':734})
  page.wait_for_timeout(180)
  assert page.evaluate("""()=>[...document.querySelectorAll('#actions22 button,#builder .tools button')].filter(e=>e.offsetWidth).every(e=>e.scrollWidth<=e.clientWidth+1 && e.getBoundingClientRect().right<=innerWidth+1 && getComputedStyle(e).whiteSpace==='nowrap') && actions22.offsetHeight<=56 && document.documentElement.scrollWidth<=innerWidth"""),width
  print(width,'OK')
 for n in [1,2,3,4]:
  select(n)
  page.click('#actions22 button:nth-child(4)')
  assert page.get_by_role("button",name="Desejos",exact=True).count()>=1
  assert page.locator('dialog[open] button:text-is("Comparar")').count()==int(n in (2,3))
  page.keyboard.press('Escape')
  page.wait_for_timeout(180)
 page.click('#actions22 button:first-child')
 page.wait_for_selector('#actions22',state='hidden')
 b.close()
