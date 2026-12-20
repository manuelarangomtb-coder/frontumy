import './build.mjs';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function visit(lang, languages, preference, query = '?ref=test') {
    const path = lang === 'en' ? 'en/' : '';
    const html = readFileSync(path + 'index.html', 'utf8');
    assert.ok(html.includes('<html lang="' + lang + '">'));
    assert.equal(html.match(/rel="alternate"/g).length, 3);
    const active = [...html.matchAll(/<a lang="(es|en)"[^>]*aria-current="page">([^<]+)<\/a>/g)];
    assert.deepEqual(active.map(m => m.slice(1)), [[lang, lang.toUpperCase()]]);
    for (const [, src] of html.matchAll(/(?:src|href)="([^"]*?\.png)"/g)) {
        assert.ok(existsSync(path + src));
    }
    const file = lang === 'en' ? 'English' : 'Spanish';
    const video = 'Videos/FutureUmy' + file + '.mp4';
    assert.ok(existsSync(video));
    assert.ok(html.includes('id="preview" href="' + (path ? '../' : '') + video + '"'));
    assert.ok(html.includes('imagenes/umy-studio-' + lang + '.jpg'));
    assert.match(html, /<video controls playsinline preload="none" aria-label="[^"]+"><\/video>/);
    const location = new URL('https://example.org/site/' + path + query + '#proceso');
    let redirect;
    location.replace = href => redirect = new URL(href, location).href;
    const links = Array.from(html.matchAll(/<a lang="(es|en)"[^>]+href="([^"]+)"/g),
        ([,lang,href]) => ({
            lang, href: new URL(href, location).href,
            addEventListener(type, handler) { this[type] = handler; }
        }));
    assert.equal(links.length, 2);
    const context = {
        URL, location, navigator: {languages}, window: {addEventListener() {}},
        document: {documentElement: {lang}, querySelectorAll: () => links},
        localStorage: {
            getItem() { if (preference === false) throw Error(); return preference; },
            setItem(key, value) { assert.equal(key, 'umy.language'); preference = value; }
        },
        history: {replaceState(_, __, url) { location.href = url.href; }}
    };
    const [detect, main] = Array.from(html.matchAll(/<script>([^]*?)<\/script>/g), m => m[1]);
    runInNewContext(detect, context);
    runInNewContext(main.split('const film')[0], context);
    return {redirect, location, links, preference: () => preference};
}

const english = 'https://example.org/site/en/?ref=test#proceso';
assert.equal(visit('es', ['en-US']).redirect, english);
assert.equal(visit('es', ['it']).redirect, english);
assert.equal(visit('es', ['fr', 'es-CO']).redirect, undefined);
assert.equal(visit('es', ['en'], false, '?lang=es').redirect, undefined);
const en = visit('en', ['es']);
assert.equal(en.redirect, undefined);
en.links[0].click({});
assert.equal(en.preference(), 'es');
assert.equal(en.links[0].href, 'https://example.org/site/?ref=test&lang=es#proceso');
const es = visit('es', ['en'], en.preference());
assert.equal(es.redirect, undefined);
es.links[1].click({});
assert.equal(es.links[1].href, english);
assert.equal(visit('es', ['es'], es.preference()).redirect, english);
console.log('ES / EN OK');
