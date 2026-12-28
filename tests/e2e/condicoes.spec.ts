import { expect, test, type Page } from '@playwright/test'

const carregada = (page: Page) => expect(page.getByRole('progressbar')).toHaveCount(0)

/** Leva a rolagem até uma fração (0 a 1) da parte presa de uma passagem. */
const irNaPassagem = (page: Page, tipo: string, fracao: number) =>
  page.locator(`.trilho.${tipo}`).evaluate((trilho: HTMLElement, f) => {
    const curso = trilho.offsetHeight - trilho.querySelector<HTMLElement>('.cena')!.offsetHeight
    const topo = trilho.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: topo + curso * f, behavior: 'instant' })
  }, fracao)

test('sem WebGL, o nome aparece aceso e a página funciona', async ({ page }) => {
  const erros: string[] = []
  page.on('pageerror', (e) => erros.push(e.message))
  await page.addInitScript(() => {
    const abrir = HTMLCanvasElement.prototype.getContext as (...a: unknown[]) => unknown
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) {
      return String(a[0]).startsWith('webgl') ? null : abrir.apply(this, a)
    } as typeof HTMLCanvasElement.prototype.getContext
  })
  await page.goto('/')
  await carregada(page)
  await expect(page.locator('.palco')).not.toHaveClass(/com-luz/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(59, 128, 232)')
  await irNaPassagem(page, 'inicio', 0.95)
  await expect(page.locator('.acoes')).toBeInViewport({ ratio: 0.99 })
  expect(erros).toEqual([])
})

test('com o armazenamento bloqueado, o idioma troca e só não é lembrado', async ({ page }) => {
  const erros: string[] = []
  page.on('pageerror', (e) => erros.push(e.message))
  await page.addInitScript(() => {
    for (const nome of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, nome, {
        get() {
          throw new DOMException('bloqueado', 'SecurityError')
        },
      })
  })
  await page.goto('/')
  await carregada(page)
  await irNaPassagem(page, 'inicio', 0.95)
  await page.locator('.menu button').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('About me')
  await page.reload()
  await carregada(page)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  expect(erros).toEqual([])
})

test('a página inteira respeita a política de conteúdo da produção', async ({ page }) => {
  const violacoes: string[] = []
  await page.exposeFunction('anotar', (v: string) => violacoes.push(v))
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (e) =>
      (window as unknown as { anotar: (v: string) => void }).anotar(
        `${e.violatedDirective}: ${e.blockedURI}`,
      ),
    ),
  )
  const resposta = await page.goto('/')
  expect(resposta!.headers()['content-security-policy']).toContain("default-src 'self'")
  await carregada(page)
  for (const id of ['sobre', 'projetos', 'experiencia', 'formacao', 'tecnologias', 'contato']) {
    await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }))
    await page.waitForTimeout(150)
  }
  await page.locator('.menu button').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  expect(violacoes).toEqual([])
  // A política está mesmo valendo: um recurso de fora é barrado e anotado.
  await page.evaluate(() => {
    new Image().src = 'https://example.com/fora.png'
  })
  await expect.poll(() => violacoes.join()).toContain('img-src')
})

for (const [nome, de, para] of [
  ['deitar', { width: 390, height: 844 }, { width: 844, height: 390 }],
  ['levantar', { width: 844, height: 390 }, { width: 390, height: 844 }],
] as const)
  for (const [secao, tipo, fracao, partes] of [
    ['na abertura', 'inicio', 0, ['h1']],
    ['em Sobre mim', 'inicio', 0.9, ['#sobre h2', '.acoes']],
    ['no contato', 'contato', 1, ['#contato h2', '.canais']],
  ] as const)
    test(`${nome} o celular ${secao} mantém o conteúdo inteiro e a animação`, async ({ page }) => {
      await page.setViewportSize(de)
      await page.goto('/')
      await carregada(page)
      if (fracao) await irNaPassagem(page, tipo, fracao)
      for (const parte of partes) await expect(page.locator(parte)).toBeInViewport({ ratio: 0.99 })
      await page.setViewportSize(para)
      for (const parte of partes) await expect(page.locator(parte)).toBeInViewport({ ratio: 0.98 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(para.width)
      if (!fracao) return
      // O desenho acompanha a largura nova e não fica vazio.
      const tela = page.locator(`.trilho.${tipo} .cena > canvas`)
      await expect
        .poll(() => tela.evaluate((e) => Math.round(e.getBoundingClientRect().width)))
        .toBe(para.width)
      if (tipo === 'inicio')
        await expect
          .poll(() =>
            tela.evaluate((e: HTMLCanvasElement) =>
              [...e.getContext('2d')!.getImageData(e.width - 2, e.height - 1, 1, 1).data].join(),
            ),
          )
          .toBe('31,95,200,255')
    })
