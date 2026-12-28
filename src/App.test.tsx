import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { App } from './App'

it('apresenta o nome como título principal', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1, name: 'Rafael Porto' })).toBeInTheDocument()
})
