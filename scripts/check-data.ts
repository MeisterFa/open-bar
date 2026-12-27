/** Checks every ingredient, cocktail and theme file. Run with: npm run check */
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { checkCocktail, checkIngredients, checkTheme, ID } from '../src/logic/validate.ts'
import type { Ingredients } from '../src/types.ts'

const root = resolve(import.meta.dirname, '..')
let problems = 0
const report = (file: string, list: string[]) => {
  for (const p of list) console.error(`  ${file}: ${p}`)
  problems += list.length
}
function read(file: string): unknown {
  try {
    return JSON.parse(readFileSync(join(root, file), 'utf8'))
  } catch (error) {
    report(file, [`is not valid JSON. ${(error as Error).message}`])
    return undefined
  }
}
function folder(name: string, check: (data: unknown) => string[]) {
  const files = readdirSync(join(root, name)).filter((f) => !f.startsWith('.'))
  for (const file of files) {
    const path = `${name}/${file}`
    if (!file.endsWith('.json') || !ID.test(file.slice(0, -5))) { report(path, ['the file name must use small letters, numbers and dashes, like "gin-fizz.json".']); continue }
    const data = read(path)
    if (data !== undefined) report(path, check(data))
  }
  return files.length
}

const ingredients = read('ingredients.json')
if (ingredients !== undefined) report('ingredients.json', checkIngredients(ingredients))
const cocktails = folder('cocktails', (data) => checkCocktail(data, (ingredients ?? {}) as Ingredients))
const themes = folder('themes', checkTheme)

if (problems) {
  console.error(`\n${problems} problem${problems === 1 ? '' : 's'} found.`)
  process.exit(1)
}
console.log(`All good: ${cocktails} cocktails, ${themes} themes, ${Object.keys(ingredients as object).length} ingredients.`)
