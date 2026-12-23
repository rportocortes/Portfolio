import { expect, it } from 'vitest'
import { embaralhar } from './embaralhar'

const frase = 'APIs, integrações e automações.'

it('termina com a frase exata', () => {
  expect(embaralhar(frase, 1, 3)).toBe(frase)
})

it('no começo troca as letras, mas mantém o tamanho, os espaços e a pontuação', () => {
  const inicio = embaralhar(frase, 0, 3)
  expect(inicio).not.toBe(frase)
  expect(inicio).toHaveLength(frase.length)
  expect(inicio.replace(/[^\s.,]/g, 'x')).toBe(frase.replace(/[^\s.,]/g, 'x'))
})
