import { useEffect, useState } from 'react'

export type Route = { path: string; query: URLSearchParams }

const read = (): Route => {
  const raw = window.location.hash.slice(1) || '/'
  const [path, search = ''] = raw.split('?')
  return { path: path.replace(/\/+$/, '') || '/', query: new URLSearchParams(search) }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const update = () => setRoute(read())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}

export const href = (path: string) => '#' + path
export const go = (path: string) => { window.location.hash = path }
