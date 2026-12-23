import type { Metadata } from 'next'

import { WishlistView } from '@/components/properties/wishlist-view'

export const metadata: Metadata = {
  title: 'Saved properties'
}

export default function WishlistPage() {
  return <WishlistView />
}
