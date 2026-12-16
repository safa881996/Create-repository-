import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { AppData } from '../types'
import { emptyData, loadData, saveData } from './store'

type DataContextValue = {
  data: AppData
  setData: (updater: (prev: AppData) => AppData) => void
  resetAll: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<AppData>(() => loadData())

  const setData = useCallback((updater: (prev: AppData) => AppData) => {
    setDataState((prev) => {
      const next = updater(prev)
      saveData(next)
      return next
    })
  }, [])

  const resetAll = useCallback(() => {
    const empty = emptyData()
    saveData(empty)
    setDataState(empty)
  }, [])

  const value = useMemo(() => ({ data, setData, resetAll }), [data, setData, resetAll])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useAppData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useAppData must be used within DataProvider')
  return ctx
}
