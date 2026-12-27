import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/** Rola até a segunda tela tomar o lugar do nome e espera ela terminar de aparecer. */
async function irParaSegundaTela(page: Page) {
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.evaluate(() => {
    const trilho = document.querySelector<HTMLElement>('.trilho.inicio')!
    window.scrollTo(
      0,
      trilho.offsetHeight - trilho.querySelector<HTMLElement>('.cena')!.offsetHeight,
    )
  })
  await expect(page.locator('.menu')).toHaveCSS('opacity', '1')
}

/** Confere o título na tela e mede a seção com o conteúdo já inteiro, e não no meio do aparecimento. */
async function semViolacaoEm(page: Page, id: string, titulo: string) {
  await expect(page.getByRole('heading', { level: 2, name: titulo })).toBeInViewport()
  for (const parte of await page.locator(`#${id} .surge`).all()) {
    // Em uma seção mais alta que a tela, cada parte só aparece quando a rolagem chega nela.
    await parte.scrollIntoViewIfNeeded()
    await expect(parte).toHaveCSS('opacity', '1')
  }
  const { violations } = await new AxeBuilder({ page })
    .include(`#${id}`)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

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

test('não tem violação de acessibilidade WCAG AA', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // Mede o contraste da dica com ela inteira na tela, e não no meio do aparecimento.
  await expect(page.locator('.dica .linha').last().locator('span').last()).toHaveCSS('opacity', '1')
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})

test('com movimento reduzido, o nome fica aceso e parado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('color', 'rgb(59, 128, 232)')
  await expect(page.locator('.palco')).not.toHaveClass(/com-luz/)
  await expect(page.locator('.abertura canvas')).toBeHidden()
  await expect(page.locator('.leitura').first()).toHaveCSS('opacity', '1')
})

test('o "Scroll Down" aparece, some e volta', async ({ page }) => {
  await page.goto('/')
  const ultima = page.locator('.dica .linha').last().locator('span').last()
  await expect(ultima).toHaveCSS('opacity', '1')
  await expect(ultima).toHaveCSS('opacity', '0')
  await expect(ultima).toHaveCSS('opacity', '1')
})

test('a primeira tela é só o nome, que não sai do lugar; a segunda aparece por cima dele', async ({
  page,
}) => {
  await page.goto('/')
  const titulo = page.getByRole('heading', { level: 1 })
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const antes = await titulo.boundingBox()
  const noCentro = (onde: string) =>
    page.evaluate(
      (o) => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(o),
      onde,
    )
  await expect(page.locator('.dica')).toHaveCSS('opacity', '1')
  await expect(page.locator('.menu')).toHaveCSS('opacity', '0')
  // O mouse alcança o nome, e não a segunda tela, que ainda está invisível.
  expect(await noCentro('.abertura')).toBe(true)

  await irParaSegundaTela(page)
  await expect(page.locator('.menu')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.acoes')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.dica')).toHaveCSS('opacity', '0')
  expect(await titulo.boundingBox()).toEqual(antes)
  expect(await noCentro('#sobre')).toBe(true)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('.menu')).toHaveCSS('opacity', '0')
  expect(await noCentro('.abertura')).toBe(true)
})

test('a segunda tela não tem violação de acessibilidade WCAG AA', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  const { violations } = await new AxeBuilder({ page })
    .include('#sobre')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})

test('Sobre mim diz o que o Rafael faz, e "Ver projetos" leva aos projetos', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  await expect(page.getByText('Sou desenvolvedor Back-End.')).toBeInViewport()
  await page.getByRole('link', { name: 'Ver projetos' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Projetos' })).toBeInViewport()
})

test('o início aparece de uma vez e fica inteiro na tela antes de a página seguir', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const trilho = page.locator('.trilho.inicio')
  // Com a chuva recém-terminada e no fim do trecho parado, a tela é a mesma.
  for (const fracao of [0.75, 0.98]) {
    await trilho.evaluate((t: HTMLElement, f) => {
      const curso = t.offsetHeight - t.querySelector<HTMLElement>('.cena')!.offsetHeight
      const topo = t.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: topo + curso * f, behavior: 'instant' })
    }, fracao)
    await expect(trilho).toHaveClass(/pronta/)
    for (const parte of ['.menu', '.sobre']) {
      await expect(page.locator(parte)).toHaveCSS('opacity', '1')
      await expect(page.locator(parte)).toBeInViewport({ ratio: 0.99 })
    }
  }
})

test('o cabeçalho fica no início e não desce com a página', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  for (const id of ['projetos', 'experiencia', 'formacao', 'tecnologias', 'contato']) {
    await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }))
    await expect(page.locator('.menu')).not.toBeInViewport()
  }
})

test('troca para inglês, lembra da escolha e volta para português', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  await page.getByRole('button', { name: 'EN, English' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('Rafael Porto | Back-End Developer')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'About me',
    'Projects',
    'Work experience',
    'Education',
    'Tech stack',
    'Let’s talk',
  ])
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await irParaSegundaTela(page)
  await page.getByRole('button', { name: 'PT, Português' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('Sobre mim')
})

test('o convite do contato fica no centro da tela', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  await page.getByRole('navigation').getByRole('link', { name: 'Contato' }).click()
  const titulo = page.getByRole('heading', { level: 2, name: 'Vamos conversar?' })
  await expect(titulo).toBeInViewport()
  for (const parte of [titulo, page.locator('.canais')]) {
    const c = (await parte.boundingBox())!
    const largura = await page.evaluate(() => document.documentElement.clientWidth)
    expect(Math.abs(c.x + c.width / 2 - largura / 2)).toBeLessThanOrEqual(1)
  }
})

for (const [item, id, titulo] of [
  ['Projetos', 'projetos', 'Projetos'],
  ['Contato', 'contato', 'Vamos conversar?'],
])
  test(`o menu leva até ${item}, sem violação WCAG AA`, async ({ page }) => {
    await page.goto('/')
    await irParaSegundaTela(page)
    await page.getByRole('navigation').getByRole('link', { name: item, exact: true }).click()
    await semViolacaoEm(page, id, titulo)
  })

for (const [id, titulo] of [
  ['tecnologias', 'Tecnologias'],
  ['experiencia', 'Experiência profissional'],
  ['formacao', 'Formação'],
])
  test(`a seção ${titulo} não tem violação WCAG AA`, async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('progressbar')).toHaveCount(0)
    await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView())
    await semViolacaoEm(page, id, titulo)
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

test('os quadradinhos da passagem se movem, e ficam parados com movimento reduzido', async ({
  page,
}) => {
  const canvas = page.locator('.trilho.inicio .cena > canvas')
  const ver = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6))
  await expect(canvas).toBeVisible()
  const antes = await ver()
  await expect.poll(ver).not.toBe(antes)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await page.evaluate(() => window.scrollTo(0, window.innerHeight))
  await expect(page.locator('.menu')).toHaveCSS('opacity', '1')
  await expect(canvas).toBeHidden()
})

test('pelo teclado, o primeiro Tab leva ao menu', async ({ page, isMobile }) => {
  test.skip(isMobile, 'celular não navega com Tab')
  await page.goto('/')
  const link = page.getByRole('navigation').getByRole('link', { name: 'Projetos', exact: true })
  // Antes de a página ser montada não há onde focar, e a tecla se perderia.
  await expect(link).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport()
  // A página vai junto: o item focado precisa estar visível.
  await expect(page.locator('.menu')).toHaveCSS('opacity', '1')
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

test('as faixas entre seções ondulam, e ficam paradas com movimento reduzido', async ({ page }) => {
  const faixa = page.locator('.borda').first()
  const ver = () => faixa.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const irAte = () => faixa.evaluate((e) => e.scrollIntoView({ block: 'center' }))
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await irAte()
  const antes = await ver()
  await expect.poll(ver).not.toBe(antes)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await irAte()
  const parada = await ver()
  await page.waitForTimeout(1000)
  expect(await ver()).toBe(parada)
})

test('cada projeto tem problema, contribuição e o seu link', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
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
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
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

test('as seções seguem a ordem combinada, sem "Como posso ajudar"', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Sobre mim',
    'Projetos',
    'Experiência profissional',
    'Formação',
    'Tecnologias',
    'Vamos conversar?',
  ])
})

test('a experiência tem só trabalho, e a formação tem faculdade e certificados', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.locator('#experiencia').getByRole('heading', { level: 3 })).toHaveText([
    'Engrenagem Digital',
    'Distral Sorvetes',
  ])
  await expect(page.locator('#formacao').getByRole('heading', { level: 3 })).toHaveText([
    'SENAI Fatesg',
    'Getting Started with Generative AI',
    'Startup Weekend Anápolis',
  ])
})

test('a chuva do contato só começa depois que Tecnologias está inteira na tela', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const ultima = page.locator('.tecnologias dl > div').last()
  const pintados = () =>
    page.locator('#contato .cena > canvas').evaluate(
      (c: HTMLCanvasElement) =>
        c
          .getContext('2d')!
          .getImageData(0, 0, c.width, c.height)
          .data.filter((v) => v).length,
    )
  // Para no ponto em que a seção termina de subir, e mais um pouco adiante.
  for (const sobra of [0, 0.4]) {
    await page.locator('#contato').evaluate((e, s) => {
      const topo = e.getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: topo + innerHeight * s, behavior: 'instant' })
    }, sobra)
    await expect(ultima).toBeInViewport({ ratio: 0.99 })
    expect(await pintados()).toBe(0)
  }
})

test('depois da chuva, as frases de Sobre mim se enchem de azul com a rolagem', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const cheio = (i: number) =>
    page
      .locator('.leitura canvas')
      .nth(i)
      .evaluate((c: HTMLCanvasElement) => {
        const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height)
        return data.filter((v, n) => n % 4 === 3 && v).length / (data.length / 4)
      })
  const irAte = (fracao: number) =>
    page.locator('#sobre').evaluate((t: HTMLElement, f) => {
      const curso = t.offsetHeight - t.querySelector<HTMLElement>('.cena')!.offsetHeight
      window.scrollTo({ top: curso * f, behavior: 'instant' })
    }, fracao)
  await irAte(0.7)
  await expect.poll(() => cheio(0)).toBe(0)
  await irAte(0.83)
  await expect.poll(() => cheio(0)).toBe(1)
  await expect.poll(() => cheio(1)).toBe(0)
  await irAte(0.96)
  await expect.poll(() => cheio(1)).toBe(1)
})
