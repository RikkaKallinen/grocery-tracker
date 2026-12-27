import { useEffect, useReducer, type ReactNode } from 'react'
import { AppContext } from './context'
import { loadData, saveData } from '../storage'
import { reducer } from './reducer'

export function AppProvider({ children }: { children: ReactNode }) {
  // Passing loadData as the init function means localStorage is read once, not on every render.
  const [state, dispatch] = useReducer(reducer, undefined, loadData)

  useEffect(() => {
    saveData(state)
  }, [state])

  return <AppContext value={{ state, dispatch }}>{children}</AppContext>
}
