"""Serve docs at /aether/ on port 8099 before running this script."""
import os
from playwright.sync_api import sync_playwright
from operations import verify
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('TEST_CHROME') or None,args=['--no-sandbox'])
 for w in [1440,320]:
  t=b.new_page(viewport={'width':w,'height':930},reduced_motion='reduce')
  t.set_default_timeout(6000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('response',lambda r:errors.append(r.url) if r.status>=400 or '/api/' in r.url else None)
  t.goto('http://127.0.0.1:8099/aether/',wait_until='networkidle')
  def click(n): t.get_by_role('button',name=n,exact=True).click()
  def width():assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
  width()
  click('Explore')
  assert t.locator('.catalog button').count()==13
  t.get_by_label('Filter topics').fill('stack')
  t.locator('.catalog button').click()
  t.locator('.pile').wait_for()
  verify(t,click,width)
  for i in range(13):
   click('New chat');click('Explore')
   t.locator('.catalog button').nth(i).click()
   t.locator('article .visual,article .trace,article .compare').first.wait_for()
   width()
   if i==2:
    click('Run query')
    assert t.locator('tbody').last.locator('tr').count()==2
  click('New chat')
  t.get_by_label('Ask Aether').fill('Unlisted topic')
  click('Send')
  t.get_by_text('This GitHub Pages edition',exact=False).wait_for()
  assert not errors,errors
  print('Pages PASS',w,flush=True)
  t.close()
 b.close()
