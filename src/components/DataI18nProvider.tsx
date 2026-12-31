'use client'

import { createContext, useCallback, useContext } from 'react'

type Dict = Record<string, string>

const DataI18nContext = createContext<Dict>({})

export function DataI18nProvider({ dict, children }: { dict: Dict; children: React.ReactNode }) {
  return <DataI18nContext.Provider value={dict}>{children}</DataI18nContext.Provider>
}

export function useDataTr(): (s?: string | null) => string {
  const dict = useContext(DataI18nContext)
  return useCallback((s?: string | null) => (s == null ? '' : dict[s] ?? s), [dict])
}
