import axios from 'axios'
import { ApiError, OpenAPI } from '../generated'

OpenAPI.BASE = ''
OpenAPI.WITH_CREDENTIALS = true

export const sessionApi = axios.create({ withCredentials: true, timeout: 8000 })

export interface GasUser {
  id: number
  username: string
}

export function apiStatus(error: unknown): number | undefined {
  if (error instanceof ApiError) return error.status
  return axios.isAxiosError(error) ? error.response?.status ?? 0 : undefined
}

export function apiMessage(error: unknown): string {
  const body: unknown = error instanceof ApiError
    ? error.body
    : axios.isAxiosError(error) ? error.response?.data : undefined
  if (body && typeof body === 'object' && 'detail' in body && typeof body.detail === 'string') {
    return body.detail
  }
  return 'Не удалось выполнить запрос. Проверьте подключение и повторите попытку.'
}

export function usingMocks(error: unknown, isGuest: boolean) {
  const status = apiStatus(error)
  return isGuest && (status === 0 || status === 502 || status === 503 || status === 504)
}

export function gasMediaUrl(url: string, fallback: string) {
  if (!url || url.startsWith('/static/')) return fallback
  try {
    const media = new URL(url)
    if (media.protocol === 'http:' || media.protocol === 'https:') {
      return `/gas-media${media.pathname}${media.search}`
    }
  } catch {
    return fallback
  }
  return fallback
}
