import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import CountryFlag from '@/components/CountryFlag'

describe('CountryFlag', () => {
  it('renders an svg with an accessible label for a known country', () => {
    render(<CountryFlag country="Kenya" />)
    const flag = screen.getByRole('img', { name: 'Flag of Kenya' })
    expect(flag.tagName).toBe('svg')
  })

  it('renders a flag for every supported country without throwing', () => {
    for (const country of ['Uganda', 'Tanzania', 'Rwanda', 'Burundi', 'Ethiopia', 'Somalia', 'DR Congo', 'S. Sudan']) {
      const { container } = render(<CountryFlag country={country} />)
      expect(container.querySelector('svg')).not.toBeNull()
    }
  })

  it('renders a fallback flag for unknown countries while keeping the label', () => {
    render(<CountryFlag country="Atlantis" />)
    expect(screen.getByRole('img', { name: 'Flag of Atlantis' })).toBeInTheDocument()
  })

  it('merges className and style props onto the svg', () => {
    const { container } = render(<CountryFlag country="Rwanda" className="w-8" style={{ width: 60 }} />)
    const svg = container.querySelector('svg') as SVGElement
    expect(svg.getAttribute('class')).toContain('w-8')
    expect(svg.getAttribute('style')).toContain('width: 60px')
  })
})
