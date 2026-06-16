import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  const h = Math.floor(diff / 3600000)
  const d = Math.floor(diff / 86400000)
  if (m < 1) return '방금 전'
  if (m < 60) return `${m}분 전`
  if (h < 24) return `${h}시간 전`
  if (d < 7) return `${d}일 전`
  return new Date(dateStr).toLocaleDateString('ko-KR')
}

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // 프로필 + 이 사람이 쓴 판매글 + 현재 로그인한 사람을 한 번에 불러오기
  const [{ data: profile }, { data: products }, { data: { user } }] = await Promise.all([
    supabase
      .from('profiles')
      .select('nickname, bio, avatar_url')
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('products')
      .select('id, title, price, category, created_at, is_sold, image_url')
      .eq('user_id', id)
      .order('created_at', { ascending: false }),
    supabase.auth.getUser(),
  ])

  // 프로필도 없고 글도 하나도 없으면 존재하지 않는 사용자
  if (!profile && (!products || products.length === 0)) {
    notFound()
  }

  const isMe = user?.id === id
  const displayName = profile?.nickname?.trim() || '이름 없는 고구마러'
  const productCount = products?.length ?? 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">

      {/* 작성자 프로필 카드 */}
      <div className="goguma-card p-8">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          {/* 프로필 사진 */}
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-orange-200 bg-orange-50 flex items-center justify-center text-4xl shrink-0">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <span>🍠</span>
            )}
          </div>

          {/* 이름 + 자기소개 */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="text-2xl font-bold text-orange-900">{displayName}</h1>
              {isMe && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-600">
                  나
                </span>
              )}
            </div>
            <p className="text-orange-500 text-sm mb-3">판매글 {productCount}개</p>
            {profile?.bio ? (
              <p className="text-orange-800 text-sm leading-relaxed whitespace-pre-wrap">
                {profile.bio}
              </p>
            ) : (
              <p className="text-orange-300 text-sm">아직 자기소개가 없어요.</p>
            )}
          </div>
        </div>

        {isMe && (
          <Link
            href="/profile"
            className="block text-center mt-5 px-4 py-2 rounded-xl text-sm font-bold border-2 border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors"
          >
            ✏️ 프로필 수정하기
          </Link>
        )}
      </div>

      {/* 이 사람이 올린 판매글 모아보기 */}
      <div>
        <h2 className="text-lg font-bold text-orange-800 mb-4 px-1">
          🛒 {displayName}님의 판매글
        </h2>
        {products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map((p) => (
              <Link key={p.id} href={`/products/${p.id}`} className="block no-underline">
                <div className="goguma-card overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  {p.image_url ? (
                    <div className="w-full overflow-hidden bg-orange-50" style={{ aspectRatio: '16/9' }}>
                      <img src={p.image_url} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div
                      className="w-full flex items-center justify-center bg-orange-50 text-4xl"
                      style={{ aspectRatio: '16/9' }}
                    >
                      🍠
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-orange-100 text-orange-600">
                        {p.category}
                      </span>
                      {p.is_sold && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-500">
                          판매완료
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-orange-900 text-base mb-1 line-clamp-2">{p.title}</h3>
                    <p className="text-orange-700 font-bold text-lg">
                      {p.price.toLocaleString('ko-KR')}원
                    </p>
                    <p className="text-orange-400 text-xs mt-2">{timeAgo(p.created_at)}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="goguma-card p-8 text-center">
            <div className="text-4xl mb-3">🌱</div>
            <p className="text-orange-500 text-sm">아직 올린 판매글이 없어요.</p>
          </div>
        )}
      </div>
    </div>
  )
}
