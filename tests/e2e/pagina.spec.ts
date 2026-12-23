import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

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

test('a primeira tela é só o nome, que não sai do lugar; a segunda sobe por cima dele', async ({
  page,
}) => {
  await page.goto('/')
  const titulo = page.getByRole('heading', { level: 1 })
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  const antes = await titulo.boundingBox()
  await expect(page.locator('.dica')).toHaveCSS('opacity', '1')
  await expect(page.locator('.apresentacao')).not.toBeInViewport()
  await page.locator('.campo').evaluate((e) => e.scrollIntoView())
  await expect(page.locator('.apresentacao header')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.acoes')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.dica')).toHaveCSS('opacity', '0')
  await expect(page.locator('.frase')).toHaveCSS('opacity', '1')
  expect(await titulo.boundingBox()).toEqual(antes)
  // O nome fica coberto: no centro da tela está a segunda tela.
  const noCentro = await page.evaluate(
    () => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.apresentacao'),
  )
  expect(noCentro).toBe(true)
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('.apresentacao')).not.toBeInViewport()
})

test('a segunda tela não tem violação de acessibilidade WCAG AA', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.locator('.campo').evaluate((e) => e.scrollIntoView())
  await expect(page.locator('.frase')).toHaveCSS('opacity', '1')
  const { violations } = await new AxeBuilder({ page })
    .include('.apresentacao')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})

test('a apresentação e Projetos são brancas, e "Ver projetos" leva até lá', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.getByRole('link', { name: 'Ver projetos' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Projetos' })).toBeInViewport()
  await expect(page.locator('.campo')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect(page.locator('.projetos')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await expect
    .poll(() => page.locator('.projetos').evaluate((e) => Math.abs(e.getBoundingClientRect().top)))
    .toBeLessThan(2)
})

test('Projetos mostra os dois cartões com seus links, sem violação WCAG AA', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.locator('.projetos').evaluate((e) => e.scrollIntoView())
  await expect(page.getByRole('heading', { level: 3 })).toHaveText([
    'AutoCare',
    'Gerenciador de Tarefas',
  ])
  await expect(page.getByRole('link', { name: 'Ver post no LinkedIn' })).toHaveAttribute(
    'href',
    /^https:\/\/www\.linkedin\.com\/feed\/update\//,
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

test('os quadradinhos da passagem se movem, e ficam parados com movimento reduzido', async ({
  page,
}) => {
  const canvas = page.locator('.passagem canvas')
  const ver = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6))
  await expect(canvas).toBeVisible()
  const antes = await ver()
  await expect.poll(ver).not.toBe(antes)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6))
  await expect(page.locator('.passagem')).toBeInViewport()
  await expect(canvas).toBeHidden()
})

test('pelo teclado, o primeiro Tab leva ao menu', async ({ page, isMobile }) => {
  test.skip(isMobile, 'celular não navega com Tab')
  await page.goto('/')
  await page.keyboard.press('Tab')
  const link = page.getByRole('link', { name: 'Projetos', exact: true })
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport()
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
