'use client'

import { useState, useRef, useEffect } from 'react'
import CountryFlag from './CountryFlag'

interface FilterDropdownProps {
  label: string
  icon: string
  options: { label: string; value: string; icon?: string }[]
  selected?: string
  onSelect: (value: string) => void
  flagFor?: (value: string) => string
}

export default function FilterDropdown({ label, icon, options, selected, onSelect, flagFor }: FilterDropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-all active:scale-95 ${
          selected
            ? 'bg-primary text-on-primary shadow-md'
            : 'border border-outline-variant bg-surface text-on-surface-variant hover:border-primary hover:text-primary'
        }`}
      >
        <span className="material-symbols-outlined text-[18px]">{icon}</span>
        {selected ? (
          <span className="inline-flex items-center gap-1.5">
            {flagFor && <CountryFlag country={flagFor(selected)} className="h-3.5 w-[21px]" />}
            {selected}
          </span>
        ) : (
          label
        )}
        <span className={`material-symbols-outlined text-[18px] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
          keyboard_arrow_down
        </span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-56 animate-scale-in overflow-y-auto overscroll-contain rounded-2xl border border-outline-variant/50 bg-surface p-2 shadow-2xl backdrop-blur-xl max-h-[min(60vh,24rem)]">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onSelect(opt.value)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm transition-all hover:bg-surface-variant ${
                selected === opt.value ? 'bg-primary/10 font-semibold text-primary' : 'text-on-surface'
              }`}
            >
              {flagFor && flagFor(opt.value) ? (
                <CountryFlag country={flagFor(opt.value)} className="h-4 w-6" />
              ) : opt.icon ? (
                <span className="material-symbols-outlined text-[18px]">{opt.icon}</span>
              ) : null}
              {opt.label}
              {selected === opt.value && (
                <span className="ml-auto material-symbols-outlined text-[18px] text-primary">check</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
