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
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.evaluate(() => window.scrollTo({ top: 1e6, behavior: 'instant' }))
  await expect(page.locator('#contato h2')).toHaveCSS('opacity', '1')
  await page.getByRole('button', { name: 'PT, mudar para inglês' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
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
  await expect(page.locator('.sobre')).toHaveCSS('opacity', '1')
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
  // Até o centésimo de pixel: abaixo disso é só arredondamento do navegador.
  const depois = await titulo.boundingBox()
  for (const lado of ['x', 'y', 'width', 'height'] as const)
    expect(depois![lado]).toBeCloseTo(antes![lado], 2)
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
  await expect(page.getByText('Desenvolvedor Back-End', { exact: true })).toBeInViewport()
  await expect(page.locator('.resumo')).toHaveText(
    'Sou desenvolvedor Back-End e estudante de Análise e Desenvolvimento de Sistemas. Atualmente, trabalho na Engrenagem Digital com desenvolvimento de software, APIs e integrações.',
  )
  await expect(page).toHaveTitle('Rafael Porto | Software Engineer')
  await page.getByRole('link', { name: 'Ver projetos' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Projetos' })).toBeInViewport()
})

test('o início aparece de uma vez e fica inteiro na tela antes de a página seguir', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const trilho = page.locator('.trilho.inicio')
  // Com a chuva recém-terminada, com as letras pela metade e no fim, tudo está à vista.
  for (const fracao of [0.52, 0.75, 0.98]) {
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

test('o cabeçalho acompanha a página ao descer e ao subir, menos na abertura', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  const menu = page.locator('.menu')
  for (const id of ['projetos', 'experiencia', 'formacao', 'tecnologias', 'contato']) {
    await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView({ behavior: 'instant' }))
    for (const passo of [40, -40]) {
      await page.evaluate((top) => window.scrollBy({ top, behavior: 'instant' }), passo)
      await expect(menu).toBeInViewport({ ratio: 0.99 })
      await expect(menu).toHaveCSS('opacity', '1')
    }
    // Sobre o conteúdo, tem fundo; no azul liso do contato, não precisa.
    const fundo = id === 'contato' ? 'rgba(0, 0, 0, 0)' : 'rgb(10, 10, 12)'
    await expect(menu).toHaveCSS('background-color', fundo)
    // Tecnologias não tem item próprio: vale a última seção do menu que passou, e não a próxima.
    if (id === 'tecnologias')
      await expect(menu.locator('[aria-current]')).toHaveAttribute('href', '#experiencia')
  }
  await expect(menu.locator('[aria-current]')).toHaveText('Contato')
  // Direto ao fim, de uma vez só, também fica sem fundo.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.evaluate(() => window.scrollTo({ top: 1e6, behavior: 'instant' }))
  await expect(menu).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  // De volta à abertura, o nome fica sozinho.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(menu).toHaveCSS('opacity', '0')
})

test('troca para inglês, lembra da escolha e volta para português', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  // O botão mostra o idioma em que a página está.
  const botao = page.locator('.menu button')
  await expect(botao).toHaveText('PT')
  await page.getByRole('button', { name: 'PT, mudar para inglês' }).click()
  await expect(botao).toHaveText('EN')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle('Rafael Porto | Software Engineer')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /developer/)
  await expect(page.locator('.resumo')).toHaveText(
    'I’m a Back-End developer and a Systems Analysis and Development student. I currently work at Engrenagem Digital, developing software, APIs and integrations.',
  )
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
  await page.getByRole('button', { name: 'EN, switch to Portuguese' }).click()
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
  await expect(destino('Chamar no WhatsApp')).toHaveAttribute('href', 'https://wa.me/5562994586396')
  await expect(destino('E-mail')).toHaveAttribute('href', 'mailto:rafaelporto2217@gmail.com')
  await expect(destino('LinkedIn')).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/rafael-porto-543bba397',
  )
  await expect(destino('GitHub')).toHaveAttribute('href', 'https://github.com/rportocortes')
  // Cada idioma entrega o seu currículo.
  for (const [botao, arquivo] of [
    ['Baixar currículo', '/Rafael-Porto-CV.pdf'],
    ['Get résumé', '/Rafael-Porto-Resume.pdf'],
  ]) {
    await expect(destino(botao)).toHaveAttribute('href', arquivo)
    const curriculo = await request.get(arquivo)
    expect(curriculo.headers()['content-type']).toContain('application/pdf')
    if (botao === 'Baixar currículo') await page.locator('.menu button').dispatchEvent('click')
  }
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
  // A maré continua atrás do título, parada.
  await expect(canvas).toBeVisible()
  const parada = await ver()
  await page.waitForTimeout(500)
  expect(await ver()).toBe(parada)
})

test('pelo teclado, o primeiro Tab leva ao menu', async ({ page, isMobile }) => {
  test.skip(isMobile, 'celular não navega com Tab')
  await page.goto('/')
  const link = page.getByRole('navigation').getByRole('link', { name: 'Projetos', exact: true })
  // Antes de a página ser montada não há onde focar, e a tecla se perderia.
  await expect(link).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(page.locator('.menu .marca')).toBeFocused()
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

test('a chuva assenta na maré, que ondula atrás do título gigante de Sobre mim', async ({
  page,
}) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  const titulo = page.getByRole('heading', { level: 2, name: 'Sobre mim' })
  await expect(titulo).toHaveCSS('color', 'rgb(255, 255, 255)')
  const cores = () =>
    page.locator('#sobre .cena > canvas').evaluate((c: HTMLCanvasElement) => {
      const ctx = c.getContext('2d')!
      const cor = (y: number) => [...ctx.getImageData(2, y, 1, 1).data].join()
      return [cor(0), cor(c.height - 1)]
    })
  await expect.poll(cores).toEqual(['10,10,12,255', '31,95,200,255'])
  const ver = () =>
    page.locator('#sobre .cena > canvas').evaluate((c: HTMLCanvasElement) => c.toDataURL())
  const antes = await ver()
  await expect.poll(ver).not.toBe(antes)
})

test('as letras de Sobre mim se enchem no lugar exato, antes de a página seguir', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const trilho = page.locator('.trilho.inicio')
  const em = (fracao: number) =>
    trilho.evaluate((t: HTMLElement, f) => {
      const curso = t.offsetHeight - t.querySelector<HTMLElement>('.cena')!.offsetHeight
      window.scrollTo({ top: curso * f, behavior: 'instant' })
    }, fracao)
  const sobre = page.locator('.sobre h2 .letras').first()

  await em(0.49)
  await expect(sobre).not.toHaveClass(/cheia/)
  // Quase cheia: a tinta vai do começo ao fim da palavra, com no máximo 10% do corpo de folga.
  await em(0.775)
  const desvio = () =>
    sobre.evaluate((e) => {
      const tela = e.querySelector('canvas')!
      const { data } = tela.getContext('2d')!.getImageData(0, 0, tela.width, tela.height)
      let [de, ate] = [tela.width, 0]
      for (let i = 3; i < data.length; i += 4)
        if (data[i] > 128) {
          const x = ((i - 3) / 4) % tela.width
          de = Math.min(de, x)
          ate = Math.max(ate, x)
        }
      const base = tela.getBoundingClientRect()
      const escala = base.width / tela.width
      const faixa = document.createRange()
      faixa.selectNodeContents(e.firstChild!)
      const palavra = faixa.getBoundingClientRect()
      const corpo = parseFloat(getComputedStyle(e).fontSize)
      return (
        Math.max(
          Math.abs(base.left + de * escala - palavra.left),
          Math.abs(base.left + ate * escala - palavra.right),
        ) / corpo
      )
    })
  await expect.poll(desvio).toBeLessThan(0.1)

  // No meio do caminho, as duas palavras enchem juntas, na mesma medida.
  await em(0.64)
  const cheio = (i: number) =>
    page
      .locator('.sobre h2 canvas')
      .nth(i)
      .evaluate((c: HTMLCanvasElement) => {
        const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height)
        return data.filter((v, k) => k % 4 === 3 && v > 128).length / (data.length / 4)
      })
  await expect.poll(() => cheio(0)).toBeGreaterThan(0.05)
  expect(await cheio(1)).toBeGreaterThan(0.05)

  await em(0.96)
  await expect(page.locator('.sobre .letras.cheia')).toHaveCount(3)
  await expect(page.getByText('Desenvolvedor Back-End', { exact: true })).toHaveCSS(
    'color',
    'rgb(255, 255, 255)',
  )
})

test('com movimento reduzido, as letras já vêm cheias', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.sobre .letras.cheia')).toHaveCount(3)
})

for (const idioma of ['pt', 'en'])
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [568, 320],
    [667, 375],
    [844, 390],
    [768, 1024],
  ])
    test(`Sobre mim cabe em ${width}x${height} e o menu responde (${idioma})`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.addInitScript((i) => localStorage.setItem('idioma', i), idioma)
      await page.goto('/')
      await irParaSegundaTela(page)
      const fora = await page.locator('.sobre :is(p, a, h2 span)').evaluateAll((partes) =>
        partes
          .filter((e) => {
            const r = e.getBoundingClientRect()
            return (
              r.left < -innerWidth * 0.02 || r.right > innerWidth + 0.5 || r.bottom > innerHeight
            )
          })
          .map((e) => e.textContent),
      )
      expect(fora).toEqual([])
      // O centro e a base de cada item do menu recebem o toque.
      const surdos = await page.locator('.menu :is(a, button)').evaluateAll((itens) =>
        itens
          .filter((e) => {
            const r = e.getBoundingClientRect()
            return (
              r.width > 0 &&
              [0.5, 0.95].some(
                (y) => document.elementFromPoint(r.x + r.width / 2, r.y + r.height * y) !== e,
              )
            )
          })
          .map((e) => e.textContent),
      )
      expect(surdos).toEqual([])
    })

test('em tela alta, Tecnologias cobre a tela inteira atrás da chuva do contato', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1376, height: 1016 })
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.evaluate(() => {
    const t = document.querySelector<HTMLElement>('#contato')!
    const curso = t.offsetHeight - t.querySelector<HTMLElement>('.cena')!.offsetHeight
    const topo = t.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: topo + curso * 0.6, behavior: 'instant' })
  })
  const caixa = () =>
    page.locator('#tecnologias').evaluate((e) => {
      const { top, bottom } = e.getBoundingClientRect()
      return top <= 0 && bottom >= window.innerHeight
    })
  await expect.poll(caixa).toBe(true)
})

test('recarregar volta para a abertura, de qualquer ponto da página', async ({ page }) => {
  const y = () => page.evaluate(() => window.scrollY)
  await page.goto('/')
  // Só com a rolagem, e depois pelo menu.
  for (const peloMenu of [false, true]) {
    await expect(page.getByRole('progressbar')).toHaveCount(0)
    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: 'instant' }))
    if (peloMenu) {
      await page.locator('.menu a[href="#projetos"]').click()
      await expect(page.locator('#projetos')).toBeInViewport()
      // A seção não fica no endereço: o Firefox desceria até ela ao recarregar.
      await expect.poll(() => new URL(page.url()).hash).toBe('')
    }
    await expect.poll(y).toBeGreaterThan(1000)
    await page.reload()
    await expect(page.getByRole('progressbar')).toHaveCount(0)
    // Dá tempo de o navegador tentar devolver a rolagem antiga.
    await page.waitForTimeout(400)
    expect(await y()).toBe(0)
    expect(new URL(page.url()).hash).toBe('')
  }
})

test('em máquina lenta, o carregamento não se arrasta e a luz dá lugar ao nome aceso', async ({
  page,
}) => {
  // Cinco quadros por segundo, como em um computador sem placa de vídeo.
  await page.addInitScript(() => {
    window.requestAnimationFrame = (f) => window.setTimeout(() => f(performance.now()), 200)
    window.cancelAnimationFrame = (id) => window.clearTimeout(id)
  })
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.locator('.palco')).not.toHaveClass(/com-luz/)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
})

test('o nome é desenhado na abertura, mesmo quando o quadro chega com horário atrasado', async ({
  page,
}) => {
  // O navegador pode entregar ao quadro um horário anterior ao momento em que ele foi pedido.
  await page.addInitScript(() => {
    const pedir = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => pedir((agora) => f(agora - 30))
  })
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const claros = async () => {
    const foto = await page.getByRole('heading', { level: 1 }).screenshot()
    return page.evaluate(async (dados) => {
      const imagem = new Image()
      imagem.src = `data:image/png;base64,${dados}`
      await imagem.decode()
      const tela = document.createElement('canvas')
      ;[tela.width, tela.height] = [imagem.width, imagem.height]
      const ctx = tela.getContext('2d')!
      ctx.drawImage(imagem, 0, 0)
      const { data } = ctx.getImageData(0, 0, tela.width, tela.height)
      let n = 0
      // Mais claro que o fundo e que o véu de fumaça: é traço ou luz do nome.
      for (let i = 2; i < data.length; i += 4) if (data[i] > 26) n++
      return n
    }, foto.toString('base64'))
  }
  // Depois da passada de luz sobra só o contorno.
  await page.waitForTimeout(2500)
  await page.addStyleTag({ content: '.dica { visibility: hidden }' })
  expect(await claros()).toBeGreaterThan(500)
})

test('um link direto abre na seção', async ({ page }) => {
  await page.goto('/#projetos')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect
    .poll(() => page.locator('#projetos').evaluate((e) => Math.abs(e.getBoundingClientRect().top)))
    .toBeLessThan(40)
})

test('trocar o idioma com o mouse não prende o cabeçalho na abertura', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  await page.getByRole('button', { name: 'PT, mudar para inglês' }).click()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(page.locator('.menu')).toHaveCSS('opacity', '0')
})

test('depois de recarregar, Voltar devolve a posição', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  await page.reload()
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.evaluate(() => window.scrollTo({ top: 4000, behavior: 'instant' }))
  await page.waitForTimeout(300)
  await page.locator('.menu a[href="#projetos"]').click()
  const y = () => page.evaluate(() => Math.round(window.scrollY))
  await expect.poll(y).toBeLessThan(3900)
  await page.goBack()
  await expect.poll(y).toBe(4000)
})

test('a luz da abertura para quando Sobre mim tapa o nome e volta com ele', async ({ page }) => {
  await page.addInitScript(() => {
    const desenhar = WebGL2RenderingContext.prototype.drawArrays
    const w = window as unknown as { desenhos: number }
    w.desenhos = 0
    WebGL2RenderingContext.prototype.drawArrays = function (...a) {
      w.desenhos++
      return desenhar.apply(this, a)
    }
  })
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const desenhos = () => page.evaluate(() => (window as unknown as { desenhos: number }).desenhos)
  // Logo depois da entrada a luz ainda estaria acesa por alguns segundos.
  await irParaSegundaTela(page)
  await expect(page.locator('.trilho.inicio')).toHaveClass(/pronta/)
  await page.waitForTimeout(200)
  const antes = await desenhos()
  await page.waitForTimeout(500)
  expect(await desenhos()).toBe(antes)
  // Sem WebGL, ou em máquina lenta, o nome já está aceso e parado: não há luz para voltar.
  if (!(await page.locator('.palco.com-luz').count())) return
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(desenhos).toBeGreaterThan(antes)
})
