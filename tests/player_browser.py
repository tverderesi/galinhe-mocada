import base64
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[1])
server = ThreadingHTTPServer(('127.0.0.1', 0), handler)
Thread(target=server.serve_forever, daemon=True).start()
root = f'http://127.0.0.1:{server.server_port}'
authored = 'A galinha <em>não é HTML</em> 🐔'
other = 'Outra mensagem.'

def payload(*items):
    return json.dumps([base64.b64encode(item.encode()).decode() for item in items])

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    tests = [
        ('en-GB', '', 'en', 'Previous', 'Play', 'Pause', 'Next'),
        ('es-MX', '', 'es', 'Anterior', 'Reproducir', 'Pausar', 'Siguiente'),
        ('pt-PT', '', 'pt-BR', 'Anterior', 'Reproduzir', 'Pausar', 'Próxima'),
        ('fr-FR', '?lang=bogus', 'pt-BR', 'Anterior', 'Reproduzir', 'Pausar', 'Próxima'),
        ('en-US', '?lang=es', 'es', 'Anterior', 'Reproducir', 'Pausar', 'Siguiente'),
    ]
    for language, suffix, locale, prev, play, pause, nxt in tests:
        context = browser.new_context(locale=language, reduced_motion='reduce', viewport={'width': 390, 'height': 800})
        page = context.new_page()
        page.route('**/citations.json', lambda route: route.fulfill(body=payload(authored, other), content_type='application/json'))
        page.goto(root + '/' + suffix)
        expect(page.locator('html')).to_have_attribute('lang', locale)
        expect(page.locator('#message')).to_have_text(authored)
        expect(page.locator('#message')).to_have_attribute('lang', 'pt-BR')
        expect(page.locator('#message em')).to_have_count(0)
        expect(page.get_by_role('button', name=play, exact=True)).to_be_visible()
        page.get_by_role('button', name=nxt, exact=True).press('Enter')
        expect(page.locator('#message')).to_have_text(other)
        page.get_by_role('button', name=prev, exact=True).click()
        expect(page.locator('#message')).to_have_text(authored)
        page.get_by_role('button', name=play, exact=True).click()
        expect(page.get_by_role('button', name=pause, exact=True)).to_be_visible()
        page.get_by_role('button', name=pause, exact=True).click()
        expect(page.get_by_role('button', name=play, exact=True)).to_be_visible()
        context.close()

    page = browser.new_page(locale='en-US', viewport={'width': 1100, 'height': 800})
    page.route('**/citations.json', lambda route: route.fulfill(body=payload(authored), content_type='application/json'))
    page.goto(root + '/')
    expect(page.locator('#message')).to_have_text(authored)
    expect(page.locator('.player')).to_be_hidden()
    page.unroute('**/citations.json')
    page.route('**/citations.json', lambda route: route.fulfill(status=404))
    page.reload()
    expect(page.locator('#message')).to_have_text('Message unavailable.')
    expect(page.locator('#message')).to_have_attribute('lang', 'en')

    page.unroute('**/citations.json')
    page.route('**/citations.json', lambda route: route.fulfill(body=payload(authored, other), content_type='application/json'))
    page.reload()
    expect(page.get_by_role('button', name='Pause', exact=True)).to_be_visible()
    page.get_by_role('button', name='Pause', exact=True).click()
    page.get_by_role('button', name='Next', exact=True).click()
    expect(page.locator('#message')).to_have_text(other)
    page.emulate_media(reduced_motion='reduce')
    expect(page.get_by_role('button', name='Play', exact=True)).to_be_visible()
    browser.close()
server.shutdown()
print('Passed: five locale paths, keyboard, UTF-8 text, fade, motion, single and unavailable fixtures')
