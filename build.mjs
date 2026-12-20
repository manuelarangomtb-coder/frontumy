import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {Script} from 'node:vm';

const site = new URL(process.env.SITE_URL || 'https://umayuxlabs.com/');
if (!site.pathname.endsWith('/')) site.pathname += '/';
const template = readFileSync('src/index.html', 'utf8');
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'};
const escapeHtml = value => value.replace(/[&<>"]/g, c => entities[c]);

const pages = ['es', 'en'].map(lang => {
    const en = lang === 'en';
    const path = en ? 'en/' : '';
    const translations = JSON.parse(readFileSync('src/locales/' + lang + '.json', 'utf8'));
    const active = ' aria-current="page"';
    const attributes = {
        lang, root: en ? '../' : '', site: escapeHtml(site.href),
        canonical: escapeHtml(new URL(path, site).href),
        activeEs: en ? '' : active, activeEn: en ? active : ''
    };
    const html = template.replace(/{{(js\.)?([\w.]+)}}/g, (_, js, key) => {
        if (Object.hasOwn(attributes, key)) return attributes[key];
        const value = translations[key];
        if (typeof value !== 'string' || !value.trim()) throw Error(lang + ': ' + key);
        return js ? JSON.stringify(value).replaceAll('<', '\\u003c') : escapeHtml(value);
    });
    if (html.includes('{{')) throw Error('Marcador sin resolver en ' + lang);
    for (const [, code] of html.matchAll(/<script>([^]*?)<\/script>/g)) new Script(code);
    return [path + 'index.html', html];
});

mkdirSync('en', {recursive:true});
for (const [file, html] of pages) writeFileSync(file, html);
