import { create } from 'zustand'
import type { ToastMessage, ToastType } from '../components/ui/Toast'

interface ToastStore {
  toasts: ToastMessage[]
  addToast: (message: string, type: ToastType, duration?: number) => string
  removeToast: (id: string) => void
  clearToasts: () => void
}

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (message, type, duration = 4000) => {
    const id = generateId()
    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }],
    }))
    return id
  },
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },
  clearToasts: () => {
    set({ toasts: [] })
  },
}))

export function useToast() {
  const store = useToastStore()

  return {
    success: (message: string, duration?: number) => store.addToast(message, 'success', duration),
    error: (message: string, duration?: number) => store.addToast(message, 'error', duration),
    warning: (message: string, duration?: number) => store.addToast(message, 'warning', duration),
    info: (message: string, duration?: number) => store.addToast(message, 'info', duration),
    remove: store.removeToast,
    clear: store.clearToasts,
  }
}
