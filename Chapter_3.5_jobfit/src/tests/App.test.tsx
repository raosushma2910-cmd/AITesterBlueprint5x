import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../App'

describe('CareerPilot foundation', () => {
  it('renders the dashboard application shell', () => {
    render(<App />)
    expect(screen.getAllByText('CareerPilot').length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
  })
})
