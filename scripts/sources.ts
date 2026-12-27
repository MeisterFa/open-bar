/** Writes SOURCES.md and the list of sites in the README from the "source" of every cocktail. Run it with "npm run sources". */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), 'utf8')
type Site = { name: string; home: string; drinks: { name: string; url: string }[] }

const sites = new Map<string, Site>()
const without: string[] = []
for (const file of readdirSync(new URL('cocktails/', root)).filter((f) => f.endsWith('.json'))) {
  const { name, source } = JSON.parse(read(`cocktails/${file}`)) as { name: string; source?: string }
  if (!source) { without.push(name); continue }
  const url = new URL(source)
  // On GitHub the project matters, not the site. Two sites also have a second address.
  const project = url.host === 'github.com' ? url.pathname.split('/').slice(0, 3).join('/') : ''
  const host = url.host.replace(/^www\./, '').replace(/^old\.(?=reddit)|^app\.(?=stevethebartender)/, '')
  const site = sites.get(host + project) ?? { name: host + project, home: url.origin + project, drinks: [] }
  site.drinks.push({ name, url: url.href.replace(/\(/g, '%28').replace(/\)/g, '%29') })
  sites.set(site.name, site)
}

const sorted = [...sites.values()].sort((a, b) => b.drinks.length - a.drinks.length || a.name.localeCompare(b.name))
const text = (s: string) => s.replace(/[[\]|*_`<]/g, '\\$&')
const total = sorted.reduce((sum, s) => sum + s.drinks.length, 0)

writeFileSync(new URL('SOURCES.md', root), `# Recipe sources

The web address of the original recipe for ${total.toLocaleString('en')} cocktails, from ${sorted.length} sites. Sites with the most recipes come first.
${without.length ? `\nWithout a web address: ${without.map(text).join(', ')}.\n` : ''}
This file is made by \`npm run sources\`, so please don't edit it by hand. [Back to the README](README.md#where-the-recipes-come-from)

${sorted.map((s) => `## ${s.name}\n\n${s.drinks.sort((a, b) => a.name.localeCompare(b.name)).map((d) => `[${text(d.name)}](${d.url})`).join(' · ')}\n`).join('\n')}`)

const COLUMNS = 3, rows = Math.ceil(sorted.length / COLUMNS)
const cell = (s?: Site) => (s ? `[${s.name}](${s.home}) (${s.drinks.length})` : '')
const table = [
  `| ${Array(COLUMNS).fill('Site (recipes)').join(' | ')} |`,
  `|${'---|'.repeat(COLUMNS)}`,
  ...Array.from({ length: rows }, (_, r) => `| ${Array.from({ length: COLUMNS }, (_, c) => cell(sorted[c * rows + r])).join(' | ')} |`),
].join('\n')
const readme = read('README.md'), marks = /(<!-- sites -->)[\s\S]*(<!-- \/sites -->)/
if (!marks.test(readme)) throw new Error('README.md has no place for the list of sites.')
writeFileSync(new URL('README.md', root), readme.replace(marks, (_, start: string, end: string) => `${start}\n<details>\n<summary><b>All ${sorted.length} sites</b></summary>\n\n${table}\n\n</details>\n${end}`))
console.log(`${total} recipes from ${sorted.length} sites, ${without.length} without a source.`)
