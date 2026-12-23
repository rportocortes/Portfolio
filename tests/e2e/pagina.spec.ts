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
  await expect(page.locator('.apresentacao')).toHaveCSS('opacity', '1')
})

test('o "Scroll Down" aparece, some e volta', async ({ page }) => {
  await page.goto('/')
  const ultima = page.locator('.dica .linha').last().locator('span').last()
  await expect(ultima).toHaveCSS('opacity', '1')
  await expect(ultima).toHaveCSS('opacity', '0')
  await expect(ultima).toHaveCSS('opacity', '1')
})

test('começa só com o nome, que nunca sai do lugar; menu, frase e botões chegam com a rolagem', async ({
  page,
}) => {
  await page.goto('/')
  const antes = await page.getByRole('heading', { level: 1 }).boundingBox()
  await expect(page.locator('.palco header')).toHaveCSS('opacity', '0')
  await expect(page.locator('.dica')).toHaveCSS('opacity', '1')
  await expect(page.locator('.apresentacao')).toHaveCSS('opacity', '0')
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(page.locator('.dica')).toHaveCSS('opacity', '0')
  expect(await page.getByRole('heading', { level: 1 }).boundingBox()).toEqual(antes)
  await expect(page.locator('.palco header')).toHaveCSS('opacity', '1')
  await expect(page.locator('.apresentacao')).toHaveCSS('opacity', '1')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(page.locator('.apresentacao')).toHaveCSS('opacity', '0')
})

test('pelo teclado, o menu aparece mesmo sem rolar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'celular não navega com Tab')
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.palco header')).toHaveCSS('opacity', '1')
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
