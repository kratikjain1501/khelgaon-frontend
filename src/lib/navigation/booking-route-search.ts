/** Parses `/bookings` URL search params (shared by route + legacy redirect). */
export function parseBookingsRouteSearch(search: Record<string, unknown>) {
  return {
    sportId:
      typeof search.sportId === 'string' || typeof search.sportId === 'number'
        ? Number(search.sportId) || undefined
        : undefined,
    bookingDate:
      typeof search.bookingDate === 'string' ? search.bookingDate : undefined,
    slotId:
      typeof search.slotId === 'string' || typeof search.slotId === 'number'
        ? Number(search.slotId) || undefined
        : undefined,
    categoryId:
      typeof search.categoryId === 'string' ||
      typeof search.categoryId === 'number'
        ? Number(search.categoryId) || undefined
        : undefined,
    fromSlots:
      search.fromSlots === true || search.fromSlots === 'true'
        ? true
        : undefined,
  };
}

/** Default `/bookings` search params for typed TanStack Router links. */
export const emptyBookingsSearch = {
  sportId: undefined,
  bookingDate: undefined,
  slotId: undefined,
  categoryId: undefined,
  fromSlots: undefined,
} as const;