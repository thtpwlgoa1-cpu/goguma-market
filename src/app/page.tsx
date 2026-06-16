import Link from 'next/link'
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

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: products } = await supabase
    .from('products')
    .select('id, title, price, category, created_at, is_sold, image_url, user_id')
    .order('created_at', { ascending: false })

  // 판매글에 보일 작성자(판매자) 프로필 한꺼번에 불러오기
  const sellerIds = [...new Set((products ?? []).map((p) => p.user_id))]
  let sellerMap: Record<string, { nickname: string | null; avatar_url: string | null }> = {}
  if (sellerIds.length > 0) {
    const { data: sellers } = await supabase
      .from('profiles')
      .select('id, nickname, avatar_url')
      .in('id', sellerIds)
    sellerMap = Object.fromEntries(
      (sellers ?? []).map((s) => [s.id, { nickname: s.nickname, avatar_url: s.avatar_url }])
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* 히어로 배너 */}
      <div className="goguma-card p-8 mb-8 text-center">
        <div className="text-5xl mb-3">🍠☀️🌾</div>
        <h1 className="text-3xl font-bold text-orange-800 mb-2">고구마마켓에 오신 걸 환영해요!</h1>
        <p className="text-orange-600 text-lg mb-6">
          따뜻한 여름 고구마 농장처럼, 이웃과 따뜻하게 거래해요
        </p>

        {user ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-orange-700 font-medium">
              안녕하세요, <strong>{user.email?.split('@')[0]}</strong>님! 🎉
            </p>
            <Link
              href="/products/new"
              className="inline-block px-6 py-3 rounded-xl font-bold text-white"
              style={{ background: 'linear-gradient(90deg, #ea580c, #f97316)' }}
            >
              + 물건 팔기
            </Link>
          </div>
        ) : (
          <div className="flex justify-center gap-3">
            <Link
              href="/auth/signup"
              className="px-6 py-3 rounded-xl font-bold text-white"
              style={{ background: 'linear-gradient(90deg, #ea580c, #f97316)' }}
            >
              회원가입하고 시작하기
            </Link>
            <Link
              href="/auth/login"
              className="px-6 py-3 rounded-xl font-bold border-2 border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors"
            >
              로그인
            </Link>
          </div>
        )}
      </div>

      {/* 서비스 소개 카드들 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[
          { icon: '🤝', title: '믿을 수 있는 거래', desc: '이웃과 직접 만나 안전하게 거래해요' },
          { icon: '💰', title: '합리적인 가격', desc: '새 상품보다 저렴하게 구할 수 있어요' },
          { icon: '🌱', title: '지구를 위한 선택', desc: '중고 거래로 환경을 지켜요' },
        ].map(({ icon, title, desc }) => (
          <div key={title} className="goguma-card p-5 text-center">
            <div className="text-3xl mb-2">{icon}</div>
            <h3 className="font-bold text-orange-800 mb-1">{title}</h3>
            <p className="text-orange-600 text-sm">{desc}</p>
          </div>
        ))}
      </div>

      {/* 상품 목록 */}
      <div>
        <h2 className="text-lg font-bold text-orange-800 mb-4 px-1">🛒 판매 중인 물건</h2>
        {products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map((p) => (
              <Link key={p.id} href={`/products/${p.id}`} className="block no-underline">
                <div className="goguma-card overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                  {/* 썸네일 사진 */}
                  {p.image_url ? (
                    <div className="w-full overflow-hidden bg-orange-50" style={{ aspectRatio: '16/9' }}>
                      <img
                        src={p.image_url}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-full flex items-center justify-center bg-orange-50 text-4xl"
                      style={{ aspectRatio: '16/9' }}
                    >
                      🍠
                    </div>
                  )}

                  {/* 텍스트 정보 */}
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

                    {/* 판매자 사진 + 닉네임 */}
                    <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-orange-50">
                      <div className="w-5 h-5 rounded-full overflow-hidden bg-orange-50 flex items-center justify-center text-[10px] shrink-0">
                        {sellerMap[p.user_id]?.avatar_url ? (
                          <img
                            src={sellerMap[p.user_id]!.avatar_url!}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span>🍠</span>
                        )}
                      </div>
                      <span className="text-xs text-orange-500 font-medium truncate">
                        {sellerMap[p.user_id]?.nickname?.trim() || '이름 없는 고구마러'}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="goguma-card p-8 text-center">
            <div className="text-4xl mb-3">🛒</div>
            <p className="text-orange-500 text-sm">
              아직 등록된 상품이 없어요.<br />
              첫 번째 판매자가 되어보세요! 🍠
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
