'use client'

import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { GoogleOAuthProvider } from '@react-oauth/google'

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''

export function Providers({ children }) {
  const [queryClient] = useState(() => new QueryClient())
  const tree = <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  // Without a client id the Google button is hidden instead of crashing.
  return GOOGLE_CLIENT_ID ? <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>{tree}</GoogleOAuthProvider> : tree
}
