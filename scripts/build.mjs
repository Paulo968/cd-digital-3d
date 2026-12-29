import { distritoHTML } from './distrito-source.mjs'
import { writeFileSync } from 'node:fs'
import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root = new URL('../', import.meta.url)
const source = new URL('public/', root)
const output = new URL('dist/', root)
rmSync(fileURLToPath(output), { recursive: true, force: true })
mkdirSync(fileURLToPath(output), { recursive: true })
cpSync(fileURLToPath(source), fileURLToPath(output), { recursive: true })
writeFileSync(new URL('vila/distrito/index.html', output), distritoHTML())
console.log('Static site published to dist/ (no runtime or build dependencies).')
