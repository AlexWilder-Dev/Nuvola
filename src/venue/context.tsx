import { createContext, useContext } from 'react'
import type { Venue } from '../shared/content'

export const VenueCtx = createContext<Venue | null>(null)

/** The pizzeria whose site this is. */
export function useVenue() {
  const v = useContext(VenueCtx)
  if (!v) throw new Error('useVenue outside a venue site')
  return v
}
