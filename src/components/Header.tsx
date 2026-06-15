import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import LogoutButton from './LogoutButton'

export default async function Header() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <header
      style={{
        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 40%, #c2410c 100%)',
        position: 'relative',
        overflow: 'hidden',
      }}
      className="text-white px-6 py-4 shadow-lg"
    >
      {/* 여름 느낌 장식 */}
      <div className="absolute bottom-0 left-0 right-0 text-xl opacity-20 whitespace-nowrap overflow-hidden" style={{ letterSpacing: '-4px' }}>
        🌾🌻🍠🌾🌻🍠🌾🌻🍠🌾🌻🍠🌾🌻🍠🌾🌻🍠🌾🌻🍠🌾🌻🍠🌾🌻
      </div>

      <div className="max-w-4xl mx-auto flex items-center justify-between relative">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <span className="text-2xl">🍠</span>
          <div>
            <div className="font-bold text-lg leading-tight">고구마마켓</div>
            <div className="text-orange-200 text-xs">따뜻한 중고거래</div>
          </div>
        </Link>

        <nav className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-orange-100 text-sm hidden sm:block">
                {user.email?.split('@')[0]}님 👋
              </span>
              <Link
                href="/profile"
                className="px-3 py-1.5 rounded-lg bg-orange-400 bg-opacity-40 hover:bg-opacity-60 text-sm font-medium transition-all"
              >
                내 정보
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="px-3 py-1.5 rounded-lg bg-orange-400 bg-opacity-40 hover:bg-opacity-60 text-sm font-medium transition-all"
              >
                로그인
              </Link>
              <Link
                href="/auth/signup"
                className="px-3 py-1.5 rounded-lg bg-white text-orange-600 hover:bg-orange-50 text-sm font-bold transition-all"
              >
                회원가입
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
