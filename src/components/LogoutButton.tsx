'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="px-3 py-1.5 rounded-lg border border-orange-200 border-opacity-50 hover:bg-orange-400 hover:bg-opacity-30 text-sm font-medium transition-all cursor-pointer"
    >
      로그아웃
    </button>
  )
}
