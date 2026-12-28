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
 page.set_default_timeout(4000)
 page.add_init_script("window.AndroidAlbum={systemTheme:v=>{},oledMode:v=>{},currentIcon:()=>window.icon||'Lilac',changeIcon:k=>window.icon=k}")
 page.goto(base+'index.html')
 def appearance():
  page.click('.gear66')
  page.get_by_text('Aparência',exact=True).last.click()
 appearance()
 for width in [320,382,430]:
  page.set_viewport_size({'width':width,'height':750})
  colors=set()
  for btn in page.locator('dialog[open] .tones73 button').all():
   btn.click()
   assert btn.get_attribute('aria-pressed')=='true'
   colors.add(page.evaluate("getComputedStyle(document.body).getPropertyValue('--lilac41')"))
   assert btn.evaluate("b=>b.scrollWidth<=b.clientWidth+1")
  assert len(colors)==10,colors
  print(width,colors)
 page.click('[data-tone=Jade]:is(button)')
 assert page.evaluate("window.icon===undefined && !document.querySelector('.match73,.avatar6 img') && document.querySelectorAll('.avatar6 svg path').length===3")
 assert page.evaluate("getComputedStyle(document.querySelector('.avatar6 path:nth-child(2)')).fill==='rgb(145, 239, 202)'")
 page.click('button[data-tone=Cobre]')
 assert page.evaluate("window.icon===undefined && getComputedStyle(document.querySelector('.avatar6 path:nth-child(2)')).fill==='rgb(255, 176, 131)'")
 page.get_by_text('Alternar claro e escuro',exact=True).last.click()
 page.reload()
 page.wait_for_selector('.gear66')
 for path in ['index.html','meus-albuns.html#search','binder.html?view=wanted']:
  page.goto(base+path);page.wait_for_timeout(400)
  assert page.evaluate("getComputedStyle(document.body).getPropertyValue('--lilac41').trim()==='#964622'"),path
 b.close()
