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
  // O menu é o último a aparecer.
  await expect(page.locator('.apresentacao header')).toHaveCSS('opacity', '1')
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
  await expect(page.locator('.frase')).toHaveCSS('opacity', '1')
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
  await expect(page.locator('.apresentacao header')).toHaveCSS('opacity', '0')
  // O mouse alcança o nome, e não a segunda tela, que ainda está invisível.
  expect(await noCentro('.abertura')).toBe(true)

  await irParaSegundaTela(page)
  await expect(page.locator('.apresentacao header')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.acoes')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.dica')).toHaveCSS('opacity', '0')
  expect(await titulo.boundingBox()).toEqual(antes)
  expect(await noCentro('.apresentacao')).toBe(true)

  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('.apresentacao header')).toHaveCSS('opacity', '0')
  expect(await noCentro('.abertura')).toBe(true)
})

test('a segunda tela não tem violação de acessibilidade WCAG AA', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  const { violations } = await new AxeBuilder({ page })
    .include('.apresentacao')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})

test('o início diz quem é o Rafael, e "Falar comigo" leva ao contato', async ({ page }) => {
  await page.goto('/')
  await irParaSegundaTela(page)
  await expect(page.getByText('Sou Rafael Porto, desenvolvedor Back-End')).toBeInViewport()
  await expect(page.getByRole('img', { name: /Retrato de Rafael Porto/ })).toBeInViewport()
  await page.getByRole('link', { name: 'Falar comigo' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Vamos conversar?' })).toBeInViewport()
})

test('o menu acompanha a página, marca a seção e some durante a chuva', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'no celular o menu fica só no início')
  await page.goto('/')
  await irParaSegundaTela(page)
  const menu = page.locator('.menu')
  const marcado = page.locator('.menu [aria-current]')
  for (const [id, nome] of [
    ['servicos', 'Serviços'],
    ['trajetoria', 'Trajetória'],
    ['projetos', 'Projetos'],
  ]) {
    await page.locator(`#${id}`).evaluate((e) => e.scrollIntoView())
    await expect(marcado).toHaveText(nome)
    await expect(menu).toBeInViewport()
  }
  const contato = page.locator('#contato')
  await contato.evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top + 300))
  await expect(menu).toHaveCSS('opacity', '0')
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(marcado).toHaveText('Contato')
  await expect(menu).toHaveCSS('background-color', 'rgb(31, 95, 200)')
})

test('Projetos mostra os três projetos com seus links, sem violação WCAG AA', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.locator('.projetos').evaluate((e) => e.scrollIntoView())
  await expect(page.locator('.projetos').getByRole('heading', { level: 3 })).toHaveText([
    'AutoCare',
    'IvyAIDevelopment',
    'Gerenciador de Tarefas',
  ])
  await expect(page.getByRole('link', { name: 'Ver post no LinkedIn' })).toHaveAttribute(
    'href',
    /^https:\/\/www\.linkedin\.com\/feed\/update\//,
  )
  await expect(page.getByRole('link', { name: 'Ver repositório do método' })).toHaveAttribute(
    'href',
    'https://github.com/ivygabriell/IvyAIDevelopment',
  )
  await expect(page.getByRole('link', { name: 'Ver no GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/rportocortes/gerenciador-de-tarefas',
  )
  const { violations } = await new AxeBuilder({ page })
    .include('.projetos')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})

for (const [item, id, titulo] of [
  ['Serviços', 'servicos', 'O que eu faço'],
  ['Trajetória', 'trajetoria', 'Trajetória'],
  ['Projetos', 'projetos', 'Projetos'],
  ['Contato', 'contato', 'Vamos conversar?'],
])
  test(`o menu leva até ${item}, sem violação WCAG AA`, async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('progressbar')).toHaveCount(0)
    const link = page.getByRole('navigation').getByRole('link', { name: item, exact: true })
    await irParaSegundaTela(page)
    await link.click()
    await expect(page.getByRole('heading', { level: 2, name: titulo })).toBeInViewport()
    // Mede o contraste com o conteúdo inteiro na tela, e não no meio do aparecimento.
    for (const parte of await page.locator(`#${id} .surge`).all())
      await expect(parte).toHaveCSS('opacity', '1')
    const { violations } = await new AxeBuilder({ page })
      .include(`#${id}`)
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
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

test('a imagem do projeto aparece com o mouse, segue o ponteiro e some ao sair', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const janela = page.locator('.janela')
  if (isMobile) {
    // Sem mouse, as imagens ficam na própria lista.
    await expect(page.locator('.projetos li > .arte')).toHaveCount(3)
    await expect(page.locator('.projetos li > .arte').first()).toBeVisible()
    await expect(janela).toBeHidden()
    return
  }
  await page.locator('.projetos').evaluate((e) => e.scrollIntoView())
  await expect(janela).toBeHidden()
  const centro = async () => {
    const c = (await janela.boundingBox())!
    return [Math.round(c.x + c.width * 0.5), Math.round(c.y + c.height * 0.52)]
  }
  for (const [i, x] of [
    [0, 500],
    [1, 700],
  ]) {
    const linha = (await page.locator('.projetos li').nth(i).boundingBox())!
    const y = Math.round(linha.y + linha.height / 2)
    await page.mouse.move(x, y)
    await expect(janela).toBeVisible()
    await expect.poll(centro).toEqual([x, y])
    // A fita para no projeto certo.
    await expect
      .poll(async () => {
        const arte = (await page.locator('.fita .arte').nth(i).boundingBox())!
        return Math.round(arte.y - (await janela.boundingBox())!.y)
      })
      .toBe(0)
    // A imagem não atrapalha o clique na linha.
    expect(
      await page.evaluate(([a, b]) => document.elementFromPoint(a, b)?.closest('a')?.href, [x, y]),
    ).toBe(await page.locator('.projetos li a').nth(i).getAttribute('href'))
  }
  await page.mouse.move(500, 5)
  await expect(janela).toBeHidden()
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
  await expect(page.locator('.apresentacao header')).toHaveCSS('opacity', '1')
  await expect(canvas).toBeHidden()
})

test('pelo teclado, o primeiro Tab leva ao menu', async ({ page, isMobile }) => {
  test.skip(isMobile, 'celular não navega com Tab')
  await page.goto('/')
  const link = page.getByRole('link', { name: 'Serviços', exact: true })
  // Antes de a página ser montada não há onde focar, e a tecla se perderia.
  await expect(link).toBeAttached()
  await page.keyboard.press('Tab')
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport()
  // A página vai junto: o item focado precisa estar visível.
  await expect(page.locator('.apresentacao header')).toHaveCSS('opacity', '1')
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
