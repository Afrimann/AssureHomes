'use client'
import AuthLoader from '@/app/components/general/AuthLoader'
import SideBarVendor from '@/app/components/pages/vendor-dashboard/SideBarVendor'
import React from 'react'
import { SidebarProvider } from '../context/SidebarContext'

interface LayoutProps {
  children: React.ReactNode
}

export default function UserDashboardLayout ({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <AuthLoader />
      <main className='flex h-screen overflow-hidden'>
        {/* sidebar (left) */}
        <div className='w-0 shrink-0 md:w-1/5'>
          <SideBarVendor />
        </div>

        {/* content space (right) */}
        <section className='flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-white'>
          {children}
        </section>
      </main>
      {/* <Footer /> */}
    </SidebarProvider>
  )
}
