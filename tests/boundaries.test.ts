import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

test('the core imports nothing but itself and touches no browser', () => {
  for (const name of readdirSync('src/core')) {
    const text = readFileSync(`src/core/${name}`, 'utf8')
    for (const [, from = ''] of text.matchAll(/^(?:import|export)\b[^'"]*\bfrom ['"]([^'"]+)['"]/gm)) assert.match(from, /^\.\/[\w-]+\.ts$/, name)
    assert.doesNotMatch(text, /\b(?:window|document|localStorage|navigator)\./, name)
  }
})
