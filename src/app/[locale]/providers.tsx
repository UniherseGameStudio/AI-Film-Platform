'use client'

import { SessionProvider } from "next-auth/react"
import { ToastProvider } from "@/contexts/ToastContext"
import { QueryProvider } from "@/components/providers/QueryProvider"
import { ThemeProvider } from "@/components/ThemeProvider"
import { SidebarProvider } from "@/components/SidebarContext"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <SidebarProvider>
      <SessionProvider
        refetchOnWindowFocus={false}
        refetchInterval={0}
      >
        <QueryProvider>
          <ToastProvider>
            {children}
          </ToastProvider>
        </QueryProvider>
      </SessionProvider>
      </SidebarProvider>
    </ThemeProvider>
  )
}
