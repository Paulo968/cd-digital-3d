import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root = new URL('../', import.meta.url)
const source = new URL('public/', root)
const output = new URL('dist/', root)
rmSync(fileURLToPath(output), { recursive: true, force: true })
mkdirSync(fileURLToPath(output), { recursive: true })
cpSync(fileURLToPath(source), fileURLToPath(output), { recursive: true })
console.log('Static site published to dist/ (no runtime or build dependencies).')
