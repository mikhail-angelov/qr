import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { render } from './src/page.js'

const origin = 'https://' + (await readFile('CNAME', 'utf8')).trim()
await rm('dist', { recursive: true, force: true })
await cp('public', 'dist', { recursive: true })
await cp('CNAME', 'dist/CNAME')
await cp('src/style.css', 'dist/style.css')
await build({
  entryPoints: ['src/generate.js', 'src/decode.js'],
  outdir: 'dist', bundle: true, minify: true, format: 'esm', splitting: true
})

const licenses = ['qrcode/license', 'dijkstrajs/LICENSE.md', 'jsqr/LICENSE']
const notices = await Promise.all(licenses.map(async path =>
  path.split('/')[0] + '\n' + await readFile('node_modules/' + path, 'utf8')
))
await writeFile('dist/licenses.txt', notices.join('\n\n'))

const urls = []
for (const lang of ['ru', 'en']) {
  for (const tool of ['generate', 'decode']) {
    const { path, html } = render(origin, lang, tool)
    await mkdir('dist' + path, { recursive: true })
    await writeFile('dist' + path + 'index.html', html)
    urls.push('  <url><loc>' + origin + path + '</loc></url>')
  }
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`)
