export type Member = { id: number; fullName: string; email: string }
export type Farmer = {
  farmerId: string; fullName: string; mobile: string; email: string; dateOfBirth: string; gender: string
  country: string; state: string; district: string; city: string; taluk: string; village: string; address: string
  landHolding: number; primaryCrop: string; registeredAt: string
}
export type Option = { name: string; code?: string }
export type Group = { name: string; count: number; state?: string }

const TOKEN_KEY = 'harvest_token'
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) } catch { return null } }
export const setToken = (t: string | null) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
}

export class ApiError extends Error { constructor(message: string, public status: number) { super(message) } }

async function send(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getToken()
  let res: Response
  try {
    res = await fetch('/api' + path, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
    })
  } catch {
    throw new ApiError('Cannot reach the server. Make sure the backend is running.', 0)
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    if (res.status === 401 && token) { setToken(null); window.dispatchEvent(new Event('harvest-logout')) }
    throw new ApiError(body.error || 'Request failed.', res.status)
  }
  return res
}

export const api = {
  get: async <T,>(path: string): Promise<T> => (await send(path)).json(),
  post: async <T,>(path: string, body: unknown): Promise<T> => (await send(path, { method: 'POST', body: JSON.stringify(body) })).json(),
  /** Downloads a CSV file from the server (the login token is sent, so a plain link would not work). */
  async download(path: string, filename: string) {
    const blob = await (await send(path)).blob()
    const url = URL.createObjectURL(blob)
    const a = Object.assign(document.createElement('a'), { href: url, download: filename })
    document.body.appendChild(a); a.click(); a.remove()
    URL.revokeObjectURL(url)
  },
}
