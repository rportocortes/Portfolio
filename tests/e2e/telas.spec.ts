import { expect, test, type Page } from '@playwright/test'

test.use({ hasTouch: true })

async function abrir(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.locator('.acoes')).toHaveCSS('opacity', '1')
}

const TELAS = [
  [320, 568],
  [375, 667],
  [390, 844],
  [667, 375],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1024, 1366],
  [1440, 900],
  [1920, 1080],
]

for (const [largura, altura] of TELAS) {
  test(`em ${largura}x${altura}, nada passa da largura e tudo se toca com o dedo`, async ({
    page,
  }) => {
    await abrir(page, largura, altura)
    const largas = await page
      .locator('main :is(h1, h2, h3, p, a, button, li, dt, dd, figure, svg)')
      .evaluateAll((partes, w) => {
        const passam = partes.filter((e) => {
          const { left, right } = e.getBoundingClientRect()
          return right > w + 0.5 || left < -0.5
        })
        return passam.map((e) => `${e.tagName} ${e.textContent}`)
      }, largura)
    expect(largas).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(largura)
    const pequenos = await page.locator('a, button').evaluateAll((alvos) =>
      alvos
        .filter((e) => {
          const { width, height } = e.getBoundingClientRect()
          return width < 43.5 || height < 43.5
        })
        .map((e) => e.textContent),
    )
    expect(pequenos).toEqual([])
  })

  test(`em ${largura}x${altura}, a abertura cabe inteira na primeira tela`, async ({ page }) => {
    await abrir(page, largura, altura)
    const medida = await page.evaluate(() => {
      const caixa = (s: string) => document.querySelector(s)!.getBoundingClientRect()
      const faixa = document.createRange()
      faixa.selectNodeContents(document.querySelector('h1')!)
      return {
        nome: faixa.getBoundingClientRect().right,
        menu: caixa('.menu').bottom,
        topoDoNome: caixa('h1').top,
        baseDoNome: caixa('h1').bottom,
        topoDoTexto: caixa('.cargo').top,
        botoes: caixa('.acoes').bottom,
      }
    })
    expect(medida.nome).toBeLessThanOrEqual(largura)
    expect(medida.topoDoNome).toBeGreaterThanOrEqual(medida.menu - 1)
    expect(medida.topoDoTexto).toBeGreaterThanOrEqual(medida.baseDoNome)
    expect(medida.botoes).toBeLessThanOrEqual(altura)
  })

  test(`em ${largura}x${altura}, o texto da abertura fica sobre azul cheio`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await abrir(page, largura, altura)
    // O contraste do texto branco só vale sobre #1F5FC8, sem quadrados de outra cor atrás.
    const cores = await page.locator('#inicio canvas.mare').evaluate((c: HTMLCanvasElement) => {
      const tela = c.getBoundingClientRect()
      const lado = tela.width / c.width
      const texto = document.querySelector('.texto')!.getBoundingClientRect()
      const de = Math.floor((texto.top - tela.top) / lado)
      const ate = Math.ceil((texto.bottom - tela.top) / lado)
      const { data } = c.getContext('2d')!.getImageData(0, de, c.width, ate - de)
      const achadas = new Set<string>()
      for (let i = 0; i < data.length; i += 4) achadas.add([...data.slice(i, i + 3)].join())
      return [...achadas]
    })
    expect(cores).toEqual(['31,95,200'])
  })
}
