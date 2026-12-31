// Compare the files in this checkout with the published UTF-8 manifest.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {resolve,sep} from 'node:path'
const root = fileURLToPath(new URL('.',import.meta.url))
const lines = readFileSync(resolve(root,'SHA256SUMS.txt'),'utf8').trimEnd().split(/\r?\n/)
const names = new Set()
for(const line of lines){
  const m = /^([a-f0-9]{64})  (.+)$/.exec(line)
  assert(m,'Malformed entry')
  const [,expected,name] = m
  const file = resolve(root,name)
  assert(file.startsWith(resolve(root)+sep)&&!names.has(name),name)
  names.add(name)
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),expected,name)
}
console.log('Verified',names.size,'files')
