import { createContext, useContext, useState, useEffect } from 'react'
import { useBatches } from '../hooks/useData'

// ── Context ──────────────────────────────────────────────────────────────────
const BatchContext = createContext(null)

export function BatchProvider({ children }) {
  const { data: batches, loading } = useBatches()
  const [selectedBatchId, setSelectedBatchId] = useState(null)

  // Auto-select the most recent active batch on load
  useEffect(() => {
    if (batches && !selectedBatchId) {
      const activeBatch = batches.find(b => b.status === 'active') || batches[0]
      if (activeBatch) setSelectedBatchId(activeBatch.id)
    }
  }, [batches, selectedBatchId])

  const selectedBatch = batches?.find(b => b.id === selectedBatchId) || null

  const value = {
    batches: batches || [],
    selectedBatch,
    selectedBatchId,
    setSelectedBatchId,
    loading,
  }

  return <BatchContext.Provider value={value}>{children}</BatchContext.Provider>
}

export function useBatch() {
  const ctx = useContext(BatchContext)
  if (!ctx) throw new Error('useBatch must be used inside BatchProvider')
  return ctx
}