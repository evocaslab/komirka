/**
 * Writes `src/data/levels.json`: every level with its seed, its shortest known way and its measured ease.
 * Run with `node scripts/levels.ts`. The same recipes give the same file.
 */
import { writeFileSync } from 'node:fs'
import { generate } from '../src/core/generate.ts'
import { PLACE_OF } from '../src/data/goods.ts'
import { CHAPTER_SIZE, RECIPES } from '../src/data/recipes.ts'

const levels = RECIPES.map((recipe, index) => {
  const began = performance.now()
  const level = generate(recipe, PLACE_OF, (index + 1) * 10_000, { deals: 400, looks: 60_000, careless: 300 })
  if (level === null) throw new Error(`level ${index + 1}: no solvable deal found`)
  const inRange = level.ease >= recipe.ease[0] && level.ease <= recipe.ease[1]
  console.log(
    `${Math.floor(index / CHAPTER_SIZE) + 1}.${(index % CHAPTER_SIZE) + 1}`,
    `crates ${level.specs.length}`,
    `par ${level.par}${level.shortest ? '' : '?'}`,
    `ease ${level.ease.toFixed(2)}${inRange ? '' : ` MISSES ${recipe.ease.join('-')}`}`,
    `${Math.round(performance.now() - began)} ms`,
  )
  return level
})
writeFileSync(new URL('../src/data/levels.json', import.meta.url), `[\n${levels.map((l) => JSON.stringify(l)).join(',\n')}\n]\n`)
