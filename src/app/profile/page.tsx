import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ProfileForm from './ProfileForm'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // 내 프로필 정보 불러오기 (없을 수도 있음)
  const { data: profile } = await supabase
    .from('profiles')
    .select('nickname, bio, avatar_url')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">

      {/* 프로필 편집 */}
      <div className="goguma-card p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-orange-800">내 프로필</h1>
          <p className="text-orange-500 text-sm mt-1">
            사진과 닉네임, 자기소개를 꾸며보세요
          </p>
        </div>

        <ProfileForm
          userId={user.id}
          initialProfile={{
            nickname: profile?.nickname ?? null,
            bio: profile?.bio ?? null,
            avatar_url: profile?.avatar_url ?? null,
          }}
        />

        <Link
          href={`/users/${user.id}`}
          className="block text-center mt-5 text-sm font-medium text-orange-600 hover:text-orange-800 transition-colors"
        >
          👀 다른 사람에게 보이는 내 공개 프로필 보기
        </Link>
      </div>

      {/* 계정 정보 */}
      <div className="goguma-card p-8">
        <h2 className="text-lg font-bold text-orange-800 mb-4">계정 정보</h2>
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
      </div>
    </div>
  )
}
