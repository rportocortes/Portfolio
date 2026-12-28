// Gera public/Rafael-Porto-Resume.pdf a partir de resume-en.html.
import { chromium } from '@playwright/test'
import { fileURLToPath } from 'node:url'

const navegador = await chromium.launch({ channel: 'chrome' })
const pagina = await navegador.newPage()
await pagina.goto(new URL('./resume-en.html', import.meta.url).href)
await pagina.evaluate(() => document.fonts.ready)
await pagina.pdf({
  path: fileURLToPath(new URL('../../public/Rafael-Porto-Resume.pdf', import.meta.url)),
  preferCSSPageSize: true,
  tagged: true,
})
await navegador.close()
