import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/** Abre a página e espera a abertura terminar de aparecer. */
async function abrir(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.locator('.acoes')).toHaveCSS('opacity', '1')
}

async function semViolacaoEm(page: Page, id: string) {
  const { violations } = await new AxeBuilder({ page })
    .include(`#${id}`)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

test('a primeira tela já diz quem é, o que faz e oferece os dois caminhos', async ({ page }) => {
  await abrir(page)
  await expect(page.getByRole('heading', { level: 1, name: 'Rafael Porto' })).toBeInViewport({
    ratio: 0.99,
  })
  await expect(page.getByText('Desenvolvedor Back-End', { exact: true })).toBeInViewport()
  for (const nome of ['Ver projetos', 'Baixar currículo'])
    await expect(page.getByRole('link', { name: nome })).toBeInViewport({ ratio: 0.99 })
  await expect(page.getByRole('navigation')).toBeInViewport({ ratio: 0.99 })
})

test('as seções seguem a ordem combinada, com Projetos logo depois da abertura', async ({
  page,
}) => {
  await abrir(page)
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Projetos',
    'Sobre mim',
    'Experiência e formação',
    'Tecnologias',
    'Vamos conversar?',
  ])
  // Projetos começa logo abaixo da abertura, sem trecho de rolagem artificial.
  const topo = await page
    .locator('#projetos')
    .evaluate((e) => (e.getBoundingClientRect().top + scrollY) / innerHeight)
  expect(topo).toBeLessThan(1.6)
})

for (const id of ['inicio', 'projetos', 'sobre', 'experiencia', 'tecnologias', 'contato'])
  test(`a seção ${id} não tem violação WCAG AA`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView())
    await semViolacaoEm(page, id)
  })

for (const [item, id] of [
  ['Projetos', 'projetos'],
  ['Experiência', 'experiencia'],
  ['Contato', 'contato'],
])
  test(`o menu leva até ${item}`, async ({ page }) => {
    await abrir(page)
    await page.getByRole('navigation').getByRole('link', { name: item, exact: true }).click()
    await expect(page.locator(`#${id}`).getByRole('heading', { level: 2 })).toBeInViewport()
  })

test('o cursor acende as letras do nome em pixels, e a luz se apaga sozinha', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'celular não tem cursor')
  await abrir(page)
  const acesos = () =>
    page.locator('canvas.luz').evaluate((c: HTMLCanvasElement) => {
      const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height)
      return data.filter((v, i) => i % 4 === 3 && v).length
    })
  await expect.poll(acesos).toBe(0)
  const nome = (await page.getByRole('heading', { level: 1 }).boundingBox())!
  await page.mouse.move(nome.x + 100, nome.y + 100)
  await page.mouse.move(nome.x + 400, nome.y + 120, { steps: 8 })
  await expect.poll(acesos).toBeGreaterThan(0)
  await expect.poll(acesos).toBe(0)
})

test('a maré de pixels se move, e fica parada com movimento reduzido', async ({ page }) => {
  const mare = page.locator('#inicio canvas.mare')
  const ver = () => mare.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  await abrir(page)
  const antes = await ver()
  await expect.poll(ver).not.toBe(antes)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(page.locator('.acoes')).toHaveCSS('opacity', '1')
  await expect.poll(() => mare.evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(20)
  const parada = await ver()
  await page.waitForTimeout(800)
  expect(await ver()).toBe(parada)
})

test('cada projeto tem problema, contribuição e o seu link', async ({ page }) => {
  await abrir(page)
  const projetos = page.locator('#projetos article')
  await expect(projetos.getByRole('heading', { level: 3 })).toHaveText([
    'AutoCare',
    'IvyAIDevelopment',
    'Gerenciador de Tarefas',
  ])
  for (const termo of ['Problema', 'Minha parte'])
    await expect(projetos.getByText(termo, { exact: true })).toHaveCount(3)
  for (const [nome, href] of [
    ['Ver post no LinkedIn', /^https:\/\/www\.linkedin\.com\/feed\/update\//],
    ['Ver repositório do método', 'https://github.com/ivygabriell/IvyAIDevelopment'],
    ['Ver no GitHub', 'https://github.com/rportocortes/gerenciador-de-tarefas'],
  ] as const)
    await expect(page.getByRole('link', { name: nome })).toHaveAttribute('href', href)
})

test('no diagrama do Ivy, a mudança no login espera a aprovação e a do filtro não', async ({
  page,
}) => {
  await abrir(page)
  const ivy = page.locator('#projetos article').nth(1)
  await expect(ivy.getByRole('listitem').filter({ hasText: 'A Lead integra' })).toBeVisible()
  await ivy.getByRole('button', { name: 'src/auth/login.js' }).click()
  await expect(ivy.getByRole('button', { name: 'src/auth/login.js' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(ivy.getByRole('listitem').filter({ hasText: 'aprovo #12' })).toBeVisible()
  // O caminho se acende até o fim.
  await expect(ivy.locator('.fluxo li.aceso')).toHaveCount(4)
})

test('troca para inglês, lembra da escolha e volta para português', async ({ page }) => {
  await abrir(page)
  await page.getByRole('button', { name: 'EN, English' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('Rafael Porto | Back-End Developer')
  const titulos = page.getByRole('heading', { level: 2 })
  await expect(titulos).toHaveText([
    'Projects',
    'About me',
    'Experience and education',
    'Tech stack',
    'Let’s talk',
  ])
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.getByRole('button', { name: 'PT, Português' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(titulos.first()).toHaveText('Projetos')
})

test('pelo teclado, o primeiro Tab leva ao menu', async ({ page, isMobile }) => {
  test.skip(isMobile, 'celular não navega com Tab')
  await abrir(page)
  await page.keyboard.press('Tab')
  const link = page.getByRole('navigation').getByRole('link', { name: 'Projetos', exact: true })
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport()
})

test('o texto de Sobre mim se enche de azul conforme a rolagem', async ({ page }) => {
  await abrir(page)
  const frase = page.locator('#sobre .leitura').first()
  const cheio = () =>
    frase.locator('canvas').evaluate((c: HTMLCanvasElement) => {
      const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height)
      return data.filter((v, i) => i % 4 === 3 && v).length / (data.length / 4)
    })
  const em = (altura: number) =>
    frase.evaluate((e, a) => {
      const { top, height } = e.getBoundingClientRect()
      const y = top + height / 2 + window.scrollY - innerHeight * a
      window.scrollTo({ top: y, behavior: 'instant' })
    }, altura)
  await em(0.97)
  await expect.poll(cheio).toBe(0)
  await em(0.3)
  await expect.poll(cheio).toBe(1)
})

test('abre sem erros no console', async ({ page }) => {
  const erros: string[] = []
  page.on('pageerror', (e) => erros.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(m.text())
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(erros).toEqual([])
})

test('não tem rolagem lateral', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const sobra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(sobra).toBeLessThanOrEqual(0)
})

test('a rodinha desliza até o ponto certo, e uma tecla assume o controle', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'celular não tem rodinha')
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const y = () => page.evaluate(() => window.scrollY)
  await page.mouse.move(400, 300)
  await page.mouse.wheel(0, 240)
  await page.mouse.wheel(0, 240)
  await expect.poll(y).toBe(480)

  await page.mouse.wheel(0, 1200)
  await page.keyboard.press('Home')
  await expect.poll(y).toBe(0)
})

test('os canais de contato e o currículo têm destino', async ({ page, request }) => {
  await page.goto('/')
  const destino = (name: string) => page.getByRole('link', { name, exact: true })
  await expect(destino('Chamar no WhatsApp')).toHaveAttribute('href', /^https:\/\/wa\.me\/\d{13}$/)
  await expect(destino('E-mail')).toHaveAttribute('href', /^mailto:[^@]+@gmail\.com$/)
  await expect(destino('LinkedIn')).toHaveAttribute('href', /linkedin\.com\/in\/rafael-porto/)
  await expect(destino('GitHub')).toHaveAttribute('href', 'https://github.com/rportocortes')
  const curriculo = await request.get((await destino('Baixar currículo').getAttribute('href'))!)
  expect(curriculo.headers()['content-type']).toContain('application/pdf')
})

test('a tela de carregamento conta até 100% e sai sozinha', async ({ page }) => {
  await page.goto('/')
  const tela = page.getByRole('progressbar', { name: 'Carregando' })
  await expect(tela).toBeVisible()
  await expect(tela).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('com movimento reduzido, não há tela de carregamento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
})
