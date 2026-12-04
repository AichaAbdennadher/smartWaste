import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { INITIAL_MOCK_ANALYSES } from '../data/mockAnalyses'
import { computeGlobalStats } from '../services/wasteApi'

const STORAGE_KEY = 'smart_waste_ai_analyses_v1'

const WasteContext = createContext(null)

export function WasteProvider({ children }) {
  const [analyses, setAnalyses] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_MOCK_ANALYSES
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(analyses))
    } catch {
      // ignore quota errors
    }
  }, [analyses])

  const addAnalysis = (newAnalysis) => {
    setAnalyses((prev) => [newAnalysis, ...prev])
  }

  const deleteAnalysis = (id) => {
    setAnalyses((prev) => prev.filter((item) => item.id !== id))
  }

  const resetMockData = () => {
    setAnalyses(INITIAL_MOCK_ANALYSES)
  }

  const getAnalysisById = (id) => analyses.find((a) => a.id === id) || null

  const globalStats = useMemo(() => computeGlobalStats(analyses), [analyses])

  const value = {
    analyses,
    globalStats,
    addAnalysis,
    deleteAnalysis,
    resetMockData,
    getAnalysisById,
    latestAnalysis: analyses[0] || null,
  }

  return <WasteContext.Provider value={value}>{children}</WasteContext.Provider>
}

export function useWaste() {
  const ctx = useContext(WasteContext)
  if (!ctx) throw new Error('useWaste must be used inside WasteProvider')
  return ctx
}
