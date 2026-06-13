import { ref } from 'vue'

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  duration?: number
}

const notifications = ref<Notification[]>([])

function add(notification: Omit<Notification, 'id'>) {
  const id = Math.random().toString(36).slice(2)
  const n: Notification = { id, duration: 4000, ...notification }
  notifications.value.push(n)

  if (n.duration && n.duration > 0) {
    setTimeout(() => remove(id), n.duration)
  }
  return id
}

function remove(id: string) {
  const idx = notifications.value.findIndex((n) => n.id === id)
  if (idx !== -1) notifications.value.splice(idx, 1)
}

export function useNotification() {
  return {
    notifications,
    success: (title: string, message?: string) => add({ type: 'success', title, message }),
    error: (title: string, message?: string) => add({ type: 'error', title, message }),
    warning: (title: string, message?: string) => add({ type: 'warning', title, message }),
    info: (title: string, message?: string) => add({ type: 'info', title, message }),
    remove,
  }
}
