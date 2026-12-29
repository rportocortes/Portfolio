import { expect, test, type Page } from '@playwright/test'

test.use({ hasTouch: true })

/** Abre a página num tamanho de tela e espera a tela de carregamento sair da frente. */
async function abrir(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
}

/** Leva a rolagem até uma fração (0 a 1) da passagem em pixels. */
const irNaPassagem = (page: Page, tipo: string, fracao: number) =>
  page.locator(`.trilho.${tipo}`).evaluate((trilho: HTMLElement, f) => {
    const curso = trilho.offsetHeight - trilho.querySelector<HTMLElement>('.cena')!.offsetHeight
    const topo = trilho.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: topo + curso * f, behavior: 'instant' })
  }, fracao)

const nadaPassa = (largura: number, altura: number) =>
  test(`em ${largura}x${altura}, nada passa da largura da tela`, async ({ page }) => {
    await abrir(page, largura, altura)
    const largas = await page
      .locator('main :is(h1, h2, h3, p, a, button, li, dt, dd, figure, svg)')
      .evaluateAll((partes, w) => {
        const passam = partes.filter((e) => e.getBoundingClientRect().right > w + 0.5)
        return passam.map((e) => `${e.tagName} ${e.textContent}`)
      }, largura)
    expect(largas).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(largura)
    const pequenos = await page.locator('a, button').evaluateAll((alvos) =>
      alvos
        .filter((e) => {
          const { width, height } = e.getBoundingClientRect()
          return height > 0 && (width < 43.5 || height < 43.5)
        })
        .map((e) => e.textContent),
    )
    expect(pequenos).toEqual([])
  })

for (const [largura, altura] of [
  [320, 568],
  [375, 667],
  [360, 740],
  [390, 844],
  [430, 932],
  [844, 390],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1024, 1366],
])
  nadaPassa(largura, altura)

test.describe('monitor', () => {
  // A densidade 3x do celular simulado daria uma tela de 5760 x 3240 pontos, que não existe.
  test.use({ deviceScaleFactor: 1 })
  nadaPassa(1440, 900)
  nadaPassa(1920, 1080)
})

for (const [largura, altura] of [
  [844, 390],
  [667, 375],
  [568, 320],
])
  test(`no celular deitado (${largura}x${altura}), o nome fica inteiro e no centro`, async ({
    page,
  }) => {
    await abrir(page, largura, altura)
    const nome = (await page.getByRole('heading', { level: 1 }).boundingBox())!
    expect(nome.y).toBeGreaterThanOrEqual(0)
    expect(nome.y + nome.height).toBeLessThanOrEqual(altura)
    expect(Math.abs(nome.y + nome.height / 2 - altura / 2)).toBeLessThanOrEqual(1)
  })

for (const tipo of ['inicio', 'contato'])
  test(`com a barra de endereço recolhida, a chuva do ${tipo} cobre a tela toda`, async ({
    browser,
    browserName,
    baseURL,
  }) => {
    test.skip(browserName !== 'chromium', 'só o Chromium simula a barra de endereço')
    const context = await browser.newContext({ baseURL, isMobile: true, hasTouch: true })
    const page = await context.newPage()
    await abrir(page, 390, 844)
    // Com a barra à vista, a tela tem 100 px a menos: 100svh passa a valer 744.
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setSmallViewportHeightDifferenceOverride', { difference: 100 })
    await expect
      .poll(() => page.locator('.palco').evaluate((e) => e.getBoundingClientRect().height))
      .toBe(744)

    await irNaPassagem(page, tipo, 0.4)
    const trilho = page.locator(`.trilho.${tipo}`)
    const fim = (parte: string) =>
      trilho.locator(parte).evaluate((e) => Math.round(e.getBoundingClientRect().bottom))
    expect(await fim('.cena > canvas')).toBeGreaterThanOrEqual(844)

    // Em 1 a tela já se solta por uma fração de pixel; em 0,99 ela ainda está presa.
    await irNaPassagem(page, tipo, 0.99)
    await expect(trilho).toHaveClass(/pronta/)
    expect(await fim('.cena')).toBeGreaterThanOrEqual(844)
    // A chuva não começa antes de a pessoa rolar.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const topo = await page.locator('.trilho.inicio').evaluate((e) => e.getBoundingClientRect().top)
    expect(topo).toBeGreaterThanOrEqual(0)
    await context.close()
  })

for (const [largura, altura] of [
  [320, 568],
  [375, 667],
  [360, 740],
  [390, 844],
  [667, 375],
  [844, 390],
  [768, 1024],
  [1024, 768],
])
  test(`em ${largura}x${altura}, os botões de Sobre mim e os contatos aparecem sem rolar mais`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await abrir(page, largura, altura)
    const ate = (raiz: string, parte: string) =>
      page.evaluate(
        ([r, p]) =>
          document.querySelector(p)!.getBoundingClientRect().bottom -
          document.querySelector(r)!.getBoundingClientRect().top,
        [raiz, parte],
      )
    expect(await ate('.campo', '.acoes')).toBeLessThanOrEqual(altura)
    expect(await ate('.azulada', '.canais')).toBeLessThanOrEqual(altura)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(largura)
  })

for (const [largura, altura] of [
  [320, 568],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1440, 900],
])
  test(`em ${largura}x${altura}, o nome respeita a margem`, async ({ page }) => {
    await abrir(page, largura, altura)
    await page.evaluate(() => document.fonts.ready)
    const sobra = await page.evaluate(() => {
      const faixa = document.createRange()
      const h1 = document.querySelector('h1')!
      faixa.selectNodeContents(h1)
      const margem = document.querySelector('.nome')!.getBoundingClientRect()
      return faixa.getBoundingClientRect().right - margem.right
    })
    expect(sobra).toBeLessThanOrEqual(1)
  })

for (const [largura, altura] of [
  [320, 568],
  [360, 740],
  [390, 844],
  [430, 932],
  [568, 320],
  [667, 375],
  [844, 390],
  [768, 1024],
  [820, 1180],
  [1024, 768],
  [1024, 1366],
])
  test(`em ${largura}x${altura}, em português e inglês, os textos das seções respeitam a margem e o rodapé não encosta nos contatos`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await abrir(page, largura, altura)
    await page.evaluate(() => document.fonts.ready)
    for (const idioma of ['pt-BR', 'en']) {
      // Pelo DOM: aqui importa o tamanho dos textos, e não o toque no botão.
      if (idioma === 'en') await page.locator('.menu button').dispatchEvent('click')
      await expect(page.locator('html')).toHaveAttribute('lang', idioma)
      const { fora, respiro } = await page.evaluate(() => {
        const faixa = document.createRange()
        const direita = (e: Element) => {
          faixa.selectNodeContents(e)
          return faixa.getBoundingClientRect().right
        }
        const fora = [...document.querySelectorAll('.secao')].flatMap((secao) => {
          const margem = parseFloat(getComputedStyle(secao).paddingRight)
          const limite = secao.getBoundingClientRect().right - margem + 0.5
          return [...secao.querySelectorAll('h2, h3, p, dt, dd, li, a, button')]
            .filter((e) => direita(e) > limite)
            .map((e) => e.textContent)
        })
        const canais = document.querySelector('.canais')!.getBoundingClientRect().bottom
        const rodape = document.querySelector('footer a')!.getBoundingClientRect().top
        return { fora, respiro: rodape - canais }
      })
      expect(fora).toEqual([])
      expect(respiro).toBeGreaterThanOrEqual(12)
    }
  })

for (const [largura, altura] of [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
  [768, 1024],
  [1024, 768],
])
  test(`em ${largura}x${altura}, o link do menu leva à seção com o título livre do cabeçalho`, async ({
    page,
  }) => {
    await abrir(page, largura, altura)
    await irNaPassagem(page, 'inicio', 0.95)
    for (const id of ['projetos', 'experiencia', 'contato']) {
      const link = page.locator(`.menu nav a[href="#${id}"]`)
      // No celular, Experiência não aparece no menu.
      if (!(await link.isVisible())) continue
      await link.tap()
      await expect(link).toHaveAttribute('aria-current', 'true')
      const folga = () =>
        page.evaluate((s) => {
          const titulo = document.querySelector(`#${s} h2`)!.getBoundingClientRect()
          return titulo.top - document.querySelector('.menu')!.getBoundingClientRect().bottom
        }, id)
      // Espera a rolagem parar.
      let antes = NaN
      await expect
        .poll(async () => {
          const agora = await folga()
          const parou = agora === antes
          antes = agora
          return parou
        })
        .toBe(true)
      expect(antes).toBeGreaterThanOrEqual(12)
    }
    // Quem chega ao contato vê todos os canais.
    const canais = (await page.locator('.canais').boundingBox())!
    expect(canais.y + canais.height).toBeLessThanOrEqual(altura)
  })

for (const barra of [0, 100])
  test(`ao sair de Sobre mim, o título nunca passa por baixo do cabeçalho sem fundo (barra de ${barra} px)`, async ({
    page,
  }) => {
    // Com a barra de endereço à vista, a janela fica menor do que 100vh.
    await page.addInitScript((b) => {
      const alto = Object.getOwnPropertyDescriptor(window, 'innerHeight')!.get!
      Object.defineProperty(window, 'innerHeight', { get: () => alto.call(window) - b })
    }, barra)
    for (const [largura, altura] of [
      [320, 568],
      [390, 844],
      [844, 390],
    ]) {
      await abrir(page, largura, altura)
      await irNaPassagem(page, 'inicio', 1)
      const cobertos = await page.evaluate(async () => {
        const menu = document.querySelector('.menu')!
        const titulo = document.querySelector('#sobre h2')!
        const ruins: number[] = []
        for (let passo = 0; passo < 30; passo++) {
          window.scrollBy({ top: 10, behavior: 'instant' })
          // O estado do cabeçalho muda no quadro seguinte à rolagem.
          for (let q = 0; q < 3; q++) await new Promise((ok) => requestAnimationFrame(ok))
          const { top, bottom } = titulo.getBoundingClientRect()
          const base = menu.getBoundingClientRect().bottom
          if (top < base && bottom > 0 && !menu.matches('.solto')) ruins.push(passo * 10 + 10)
        }
        return ruins
      })
      expect(cobertos).toEqual([])
    }
  })

for (const idioma of ['pt', 'en'])
  for (const [largura, altura] of [
    [1024, 600],
    [1278, 579],
    [1280, 720],
    [1366, 768],
    [1366, 650],
    [1440, 789],
    [1440, 900],
    [1920, 950],
  ])
    test(`em ${largura}x${altura}, Sobre mim tem o título grande e tudo na mesma tela (${idioma})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((i) => localStorage.setItem('idioma', i), idioma)
      await abrir(page, largura, altura)
      await page.evaluate(() => document.fonts.ready)
      const medir = () =>
        page.evaluate(() => {
          const campo = document.querySelector('.campo')!.getBoundingClientRect()
          const h2 = document.querySelector('#sobre h2')!
          const segunda = h2.querySelectorAll('span')[1].getBoundingClientRect()
          const partes = [...document.querySelectorAll('#sobre :is(.cargo, .resumo, .acoes a)')]
          const tela = document.querySelector<HTMLCanvasElement>('#sobre .cena > canvas')!
          const lado = tela.clientWidth / tela.width
          const ctx = tela.getContext('2d')!
          const caixas = partes.map((e) => e.getBoundingClientRect())
          return {
            corpo: parseFloat(getComputedStyle(h2).fontSize) / window.innerWidth,
            topo: h2.getBoundingClientRect().top - campo.top,
            altura: campo.height,
            // Nenhum texto encosta na segunda palavra do título.
            batidas: caixas.filter((r) => r.right > segunda.left && r.top < segunda.bottom).length,
            // Atrás do alto de cada texto o fundo já é o azul liso.
            fundos: caixas.flatMap((r) =>
              [r.left, r.right - 1].map((x) => {
                const y = Math.floor((r.top - campo.top) / lado)
                return [...ctx.getImageData(Math.floor(x / lado), y, 1, 1).data].join()
              }),
            ),
          }
        })
      await expect
        .poll(async () => (await medir()).fundos.every((f) => f === '31,95,200,255'))
        .toBe(true)
      const m = await medir()
      expect(m.corpo).toBeGreaterThan(0.22)
      expect(m.topo).toBeLessThan(70)
      expect(m.altura).toBeLessThanOrEqual(altura + 0.5)
      expect(m.batidas).toBe(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(largura)
    })

for (const [largura, altura, esperado] of [
  [390, 844, ['acima', 'acima', 'acima']],
  [1000, 800, ['acima', 'acima', 'acima']],
  [1001, 800, ['abaixo', 'à direita', 'à esquerda']],
  [1440, 900, ['abaixo', 'à direita', 'à esquerda']],
] as const)
  test(`em ${largura}x${altura}, o texto dos projetos fica ${esperado.join(', ')} do painel, e a leitura segue a tela`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    // Abre na outra largura: a ordem também precisa mudar com a página aberta.
    await abrir(page, largura > 1000 ? 390 : 1440, altura)
    await page.setViewportSize({ width: largura, height: altura })
    const medir = () =>
      page.locator('#projetos article').evaluateAll((artigos) =>
        artigos.map((a) => {
          const [ficha, painel] = [a.querySelector('.ficha')!, a.querySelector('.fluxo')!]
          const [f, p] = [ficha.getBoundingClientRect(), painel.getBoundingClientRect()]
          const lugar =
            f.bottom <= p.top
              ? 'acima'
              : f.top >= p.bottom
                ? 'abaixo'
                : f.right <= p.left
                  ? 'à esquerda'
                  : 'à direita'
          const leitura =
            ficha.compareDocumentPosition(painel) & Node.DOCUMENT_POSITION_FOLLOWING
              ? 'texto'
              : 'painel'
          return { lugar, leitura }
        }),
      )
    await expect.poll(medir).toEqual(
      esperado.map((lugar) => ({
        lugar,
        leitura: lugar === 'acima' || lugar === 'à esquerda' ? 'texto' : 'painel',
      })),
    )
  })
