import React from 'react';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { load } from 'cheerio';
import TurndownService from 'turndown';
import App from '../App';
import { CONTACT_INFO, SITE_URL } from '../constants';
import { pages } from '../routes';
import '../i18n';

const output = new URL('../dist/', import.meta.url);
const template = readFileSync(new URL('index.html', output), 'utf8');
const write = (path: string, content: string) => {
  const file = new URL(path, output);
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, content);
};

const markdown = new TurndownService({ headingStyle: 'atx' });
markdown.remove(['script', 'style', 'iframe', 'img', 'form', 'noscript']);
markdown.addRule('singleLineHeading', {
  filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  replacement: (_content, node) => {
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    return '\n\n' + '#'.repeat(Number(node.nodeName[1])) + ' ' + text + '\n\n';
  },
});

function render(path: string) {
  const markup = renderToString(
    <div id="root"><StaticRouter location={path}><App /></StaticRouter></div>,
  );
  const rootIndex = markup.indexOf('<div id="root">');
  if (rootIndex === -1) throw new Error('Missing React root for ' + path);

  const html = template
    .replace('</head>', () => markup.slice(0, rootIndex) + '</head>')
    .replace('<div id="root"></div>', () => markup.slice(rootIndex));
  return { html, $: load(html) };
}

const manifest = pages.map(({ path, section, Component }) => {
  const { html, $ } = render(path);
  const title = $('head title').text();
  const description = $('head meta[name=description]').attr('content')?.trim();
  if (!title || !description || $('main h1').length !== 1 ||
      $('head link[rel=canonical]').attr('href') !== SITE_URL + path) {
    throw new Error('Invalid title, description, canonical or heading for ' + path);
  }

  const slug = path.slice(1) || 'index';
  const htmlFile = path === '/' ? 'index.html' : 'page-html/' + slug + '.html';
  const markdownFile = slug + '.md';
  write(htmlFile, html);

  const main = $('main');
  main.find('svg, [aria-hidden=true], form, iframe, img, noscript').remove();
  main.find('a[href]').each((_, link) => {
    const href = $(link).attr('href')!;
    $(link).attr('href', new URL(href, SITE_URL + path).href);
    $(link).after(' ');
  });
  const content = markdown.turndown(main.html()!);
  const contact = path === '/' ? [
    '',
    '## Contactos',
    '',
    CONTACT_INFO.ADDRESS,
    '',
    '- [Telefone ' + CONTACT_INFO.PHONE + '](tel:' + CONTACT_INFO.PHONE.replace(/\s/g, '') + ')',
    '- [Email ' + CONTACT_INFO.EMAIL + '](mailto:' + CONTACT_INFO.EMAIL + ')',
    '- [Contactos, formulário e localização](' + SITE_URL + '/contact)',
  ].join('\n') : '';
  write(markdownFile, content + '\n' + contact + '\n');

  // HTML and Markdown share the same public source and editorial update date.
  let lastModified = '';
  try {
    lastModified = execFileSync('git', ['log', '-1', '--format=%cs', '--',
      'pages/' + Component.name + '.tsx', 'locales/pt.json', 'constants.ts'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    // Source archives can be built without Git metadata.
  }

  return { path, slug, htmlFile, markdownFile, title, description, section, lastModified };
});

write('404.html', render('/404').html);
write('page-html/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  manifest.map(({ path, lastModified }) =>
    '  <url><loc>' + SITE_URL + path + '</loc>' +
    (lastModified ? '<lastmod>' + lastModified + '</lastmod>' : '') + '</url>',
  ).join('\n') + '\n</urlset>\n');

const sections = [...new Set(manifest.map(({ section }) => section))];
const llms = ['# Ósseo+', '',
  '> Centro em Sacavém, Portugal, dedicado à saúde óssea, força muscular e equilíbrio.',
  ...sections.flatMap((section) => ['', '## ' + section, '',
    ...manifest.filter((item) => item.section === section).map(({ title, markdownFile, description }) =>
      '- [' + title.replace(/ \| Ósseo\+$/, '') + '](' + SITE_URL + '/' + markdownFile + '): ' +
      description.replace(/\s+/g, ' '),
    ),
  ]),
  '',
].join('\n');
write('llms.txt', llms);

const card = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json',
  version: '1.0',
  protocolVersion: '2025-11-25',
  serverInfo: { name: 'pt.osseo/website', title: 'Ósseo+', version: '1.0.0' },
  description: 'Consulta em Markdown das páginas públicas da Ósseo+.',
  documentationUrl: SITE_URL + '/llms.txt',
  transport: { type: 'streamable-http', endpoint: SITE_URL + '/mcp' },
  capabilities: { resources: {} },
  resources: ['dynamic'],
};
write('.well-known/mcp/server-card.json', JSON.stringify(card, null, 2) + '\n');
