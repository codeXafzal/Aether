def verify(t,click,width):
    def items():
        return t.locator('.structure strong').all_text_contents()
    def disabled(name):
        return t.get_by_role('button',name=name,exact=True).is_disabled()
    assert items()==['Type A','Type B']
    assert t.locator('.pile').evaluate("el=>getComputedStyle(el).flexDirection")=='column-reverse'
    click('Push')
    assert items()[-1]=='Type C'
    click('Pop')
    assert items()==['Type A','Type B']
    click('Pop');click('Pop')
    assert disabled('Pop')
    click('Reset example')
    assert items()==['Type A','Type B']
    width()
    click('New chat')
    t.get_by_label('Ask Aether').fill('What is a queue?')
    click('Send')
    t.locator('.lane').wait_for()
    assert items()==['Notes','Report']
    assert 'FIFO' in t.locator('.visual .top').inner_text()
    assert '[0]' not in t.locator('.visual').inner_text()
    click('Enqueue')
    assert items()==['Notes','Report','Photo']
    click('Dequeue')
    assert items()==['Report','Photo']
    assert t.locator('.lane small').all_text_contents()==['Front','Rear']
    width()
    import os
    if os.getenv('UI_SHOTS'):t.screenshot(path='/tmp/queue'+str(t.viewport_size["width"])+'.png')
    click('Enqueue');click('Enqueue')
    assert disabled('Enqueue')
    width()
    for _ in range(4): click('Dequeue')
    assert disabled('Dequeue') and not items()
    click('Enqueue')
    assert len(items())==1
    click('Reset example')
    assert items()==['Notes','Report']
