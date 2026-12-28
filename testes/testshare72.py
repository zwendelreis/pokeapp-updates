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
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,device_scale_factor=1)
 page.on("pageerror",lambda e:print("ERROR",e,flush=True))
 page.add_init_script('window.AndroidAlbum={systemTheme:v=>{},oledMode:v=>{}}')
 page.goto(base+'index.html')
 page.wait_for_timeout(500)
 page.evaluate("""()=>{const p=Hub.progress(), sample=Family.slice(0,14).map(c=>c.key);p.owned=sample.slice(0,8);p.wanted=sample.slice(8);Hub.put("pokemon-personal-progress-v1",p);Hub.homeFrom(p)}""")
 page.set_default_timeout(6000)
 page.goto(base+'binder.html?view=wanted')
 page.wait_for_timeout(1000)
 page.evaluate("()=>{window.AndroidAlbum.shareCard=(s,c)=>window.sent=[s.length,c,s===document.getElementById('collectionShareImage').toDataURL('image/jpeg',.93).split(',')[1]]}")
 page.click('#grid .picture')
 page.click('#detailShare')
 def ready():
  page.wait_for_selector('#collectionShareSend:enabled')
  return page.evaluate("()=>[intent72.value,collectionShareImage.width,collectionShareImage.height,collectionShareCaption.value]")
 print('single',ready(),flush=True)
 page.screenshot(path='editor.png')
 for m in ['0','1','2','3','4']:
  page.click('#intent72Button');page.locator('dialog.choices73[open]>button').nth(int(m)).click()
  if m=='2':
   page.click('#collectionShare summary')
   page.fill('#value72','49,90')
   page.fill('#quantity72','2')
   page.fill('#language72','Português')
   page.click('#format72Button');page.locator('dialog.choices73[open]>button').last.click()
  print(m,ready(),flush=True)
  page.evaluate('window.sent=null');page.click('#collectionShareSend')
  sent=page.evaluate('window.sent')
  print(sent,flush=True)
  assert sent[2] and sent[1]==page.locator('#collectionShareCaption').input_value()
 page.click('#style72Button');page.locator('dialog.choices73[open]>button').last.click()
 print('original',ready())
 page.goto(base+'binder.html?view=wanted')
 page.wait_for_timeout(650)
 page.click('#batchShareToggle')
 for x in page.locator('#grid input[type=checkbox]').all():x.check()
 page.locator('#actions22 button').last.click()
 print('batch',ready(),flush=True)
 page.screenshot(path='batch.png')
 page.goto(base+'index.html?open=family#album')
 page.wait_for_timeout(600)
 page.evaluate("shareCards([cards[0]])")
 print('family',ready(),flush=True);page.screenshot(path='family.png')
