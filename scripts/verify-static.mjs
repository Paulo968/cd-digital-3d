import { distritoHTML } from './distrito-source.mjs'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { Script } from 'node:vm'
const root = new URL('../public/', import.meta.url)
const htmlPaths = ['index.html', 'vila/index.html', 'vila/distrito/index.html', 'goiania/index.html']
for (const path of htmlPaths) {
  const url = new URL(path, root)
  const html = path === 'vila/distrito/index.html' ? distritoHTML() : readFileSync(url, 'utf8')
  assert(/<!doctype html>/i.test(html), path + ': missing doctype')
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    new Script(match[1], { filename: path })
  }
  for (const match of html.matchAll(/\bhref="([^"]+)"/g)) {
    const href = match[1]
    if (/^(?:https?:|#|mailto:|tel:)/i.test(href)) continue
    const target = new URL(href, url)
    if (target.pathname.endsWith('/')) target.pathname += 'index.html'
    assert(existsSync(target), path + ': broken relative link ' + href)
  }
}
const entry = readFileSync(new URL('index.html', root), 'utf8')
assert(entry.includes('content="0; url=./vila/distrito/"'))
console.log('PASS: HTML entry points, embedded JavaScript syntax and local navigation.')
