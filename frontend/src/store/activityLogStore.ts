import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ActivitySeverity = 'info' | 'warning' | 'error' | 'success'
export type ActivitySource = 'web' | 'api' | 'system' | 'mobile'

export interface ActivityLog {
  id: string
  timestamp: string
  userId: string | null
  userName: string | null
  userRole: string | null
  action: string
  entityType: string
  entityId: string | null
  entityName: string | null
  description: string
  ipAddress: string
  userAgent: string
  severity: ActivitySeverity
  metadata?: Record<string, any>
  source: ActivitySource
}

interface ActivityLogState {
  logs: ActivityLog[]
  addLog: (log: Omit<ActivityLog, 'id' | 'timestamp' | 'ipAddress' | 'userAgent'> & { id?: string; timestamp?: string; ipAddress?: string; userAgent?: string }) => void
  clear: () => void
}

function generateId(): string {
  return String(Date.now())
}

export const useActivityLogStore = create<ActivityLogState>()(
  persist(
    (set, get) => ({
      logs: [],
      addLog: (log) => {
        const entry: ActivityLog = {
          id: log.id || generateId(),
          timestamp: log.timestamp || new Date().toISOString(),
          ipAddress: log.ipAddress || '127.0.0.1',
          userAgent: log.userAgent || (typeof navigator !== 'undefined' ? navigator.userAgent : 'web'),
          ...log,
        }
        set({ logs: [entry, ...get().logs].slice(0, 1000) })
      },
      clear: () => set({ logs: [] })
    }),
    {
      name: 'isp-activity-logs'
    }
  )
)


