// Gera public/fonts/yuji-boku-jp.woff2 só com os caracteres japoneses usados em src/.
// Rode `npm run font:jp` sempre que adicionar texto em japonês (kanji, hiragana ou katakana).
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const JP = /[　-ヿ一-鿿＀-￯]/
const chars = new Set()
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    // data/kanji.ts só tem traços (paths), não texto exibido com a fonte.
    else if (/\.tsx?$/.test(name) && !path.endsWith('kanji.ts')) for (const c of readFileSync(path, 'utf8')) if (JP.test(c)) chars.add(c)
  }
}
walk('src')

const text = [...chars].sort().join('')
const query = `family=${encodeURIComponent('Yuji Boku')}&text=${encodeURIComponent(text)}&display=swap`
const css = await (await fetch(`https://fonts.googleapis.com/css2?${query}`, {
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' },
})).text()
const url = css.match(/url\((https:[^)]+)\)/)?.[1]
if (!url) throw new Error(`Resposta inesperada do Google Fonts:\n${css}`)
const font = Buffer.from(await (await fetch(url)).arrayBuffer())
writeFileSync('public/fonts/yuji-boku-jp.woff2', font)
console.log(`${chars.size} caracteres, ${font.length} bytes: ${text}`)
