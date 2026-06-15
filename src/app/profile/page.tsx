import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="goguma-card p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🍠</div>
          <h1 className="text-2xl font-bold text-orange-800">내 정보</h1>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
            <div className="text-xs text-orange-400 font-medium mb-1">이메일</div>
            <div className="text-orange-800 font-semibold">{user.email}</div>
          </div>

          <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
            <div className="text-xs text-orange-400 font-medium mb-1">가입일</div>
            <div className="text-orange-800 font-semibold">
              {new Date(user.created_at).toLocaleDateString('ko-KR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
            <div className="text-xs text-orange-400 font-medium mb-1">이메일 인증</div>
            <div className="font-semibold">
              {user.email_confirmed_at ? (
                <span className="text-green-600">✅ 인증 완료</span>
              ) : (
                <span className="text-orange-500">⏳ 인증 대기 중</span>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-orange-400 mt-8">
          🌾 앞으로 닉네임, 프로필 사진 등을 추가할 예정이에요
        </p>
      </div>
    </div>
  )
}
