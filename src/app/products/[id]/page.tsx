import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import EditDeleteButtons from './EditDeleteButtons'
import CommentSection, { type Comment } from './CommentSection'
import LikeButton from './LikeButton'

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: product }, { data: { user } }] = await Promise.all([
    supabase.from('products').select('*').eq('id', id).single(),
    supabase.auth.getUser(),
  ])

  if (!product) notFound()

  const isOwner = user?.id === product.user_id

  // 댓글 + 좋아요 + 판매자 프로필 데이터 불러오기
  const [{ data: commentsData }, { count: likeCount }, likedRes, { data: seller }] = await Promise.all([
    supabase
      .from('comments')
      .select('id, user_id, author_name, content, created_at, updated_at')
      .eq('product_id', id)
      .order('created_at', { ascending: true }),
    supabase
      .from('likes')
      .select('*', { count: 'exact', head: true })
      .eq('product_id', id),
    user
      ? supabase
          .from('likes')
          .select('id')
          .eq('product_id', id)
          .eq('user_id', user.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from('profiles')
      .select('nickname, avatar_url')
      .eq('id', product.user_id)
      .maybeSingle(),
  ])

  const sellerName = seller?.nickname?.trim() || '이름 없는 고구마러'

  const comments = (commentsData ?? []) as Comment[]
  const currentUserName = user?.email?.split('@')[0] ?? null
  const initialLiked = !!likedRes?.data

  // 댓글 작성자들의 프로필(사진·닉네임) 한꺼번에 불러오기 (+ 현재 로그인 사용자)
  const authorIds = [
    ...new Set([...comments.map((c) => c.user_id), ...(user ? [user.id] : [])]),
  ]
  let authorProfiles: Record<string, { nickname: string | null; avatar_url: string | null }> = {}
  if (authorIds.length > 0) {
    const { data: authorProfs } = await supabase
      .from('profiles')
      .select('id, nickname, avatar_url')
      .in('id', authorIds)
    authorProfiles = Object.fromEntries(
      (authorProfs ?? []).map((p) => [p.id, { nickname: p.nickname, avatar_url: p.avatar_url }])
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">

      {/* 뒤로가기 */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-orange-600 text-sm font-medium mb-6 hover:text-orange-800 transition-colors"
      >
        ← 목록으로
      </Link>

      {/* 상품 사진 */}
      {product.image_url && (
        <div className="w-full rounded-2xl overflow-hidden mb-4 border border-orange-100" style={{ aspectRatio: '16/9' }}>
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="goguma-card p-8">

        {/* 카테고리 + 판매완료 뱃지 */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm font-medium px-3 py-1 rounded-full bg-orange-100 text-orange-600">
            {product.category}
          </span>
          {product.is_sold && (
            <span className="text-sm font-bold px-3 py-1 rounded-full bg-gray-200 text-gray-500">
              판매완료
            </span>
          )}
          {isOwner && (
            <span className="text-sm font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-600">
              내 판매글
            </span>
          )}
        </div>

        {/* 제목 */}
        <h1 className="text-2xl font-bold text-orange-900 mb-4">{product.title}</h1>

        {/* 가격 */}
        <div className="text-3xl font-bold text-orange-600 mb-6">
          {product.price.toLocaleString('ko-KR')}원
        </div>

        {/* 구분선 */}
        <hr className="border-orange-100 mb-6" />

        {/* 판매자 정보 (누르면 공개 프로필로 이동) */}
        <Link
          href={`/users/${product.user_id}`}
          className="flex items-center gap-3 mb-6 p-3 rounded-xl bg-orange-50 border border-orange-100 hover:bg-orange-100 transition-colors no-underline"
        >
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-orange-200 bg-white flex items-center justify-center text-xl shrink-0">
            {seller?.avatar_url ? (
              <img src={seller.avatar_url} alt={sellerName} className="w-full h-full object-cover" />
            ) : (
              <span>🍠</span>
            )}
          </div>
          <div className="flex-1">
            <div className="text-xs text-orange-400 font-medium">판매자</div>
            <div className="text-orange-800 font-bold">{sellerName}</div>
          </div>
          <span className="text-orange-400 text-sm">프로필 보기 →</span>
        </Link>

        {/* 설명 */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-orange-400 mb-2">상품 설명</h2>
          {product.description ? (
            <p className="text-orange-800 leading-relaxed whitespace-pre-wrap">
              {product.description}
            </p>
          ) : (
            <p className="text-orange-300 text-sm">작성된 설명이 없어요.</p>
          )}
        </div>

        {/* 등록일 */}
        <p className="text-xs text-orange-300 text-right">
          {formatDate(product.created_at)}에 등록
        </p>
      </div>

      {/* 좋아요 버튼 */}
      <div className="mt-4">
        <LikeButton
          productId={product.id}
          currentUserId={user?.id ?? null}
          initialCount={likeCount ?? 0}
          initialLiked={initialLiked}
        />
      </div>

      {/* 수정 / 삭제 버튼 (내 글일 때만) */}
      {isOwner && (
        <EditDeleteButtons productId={product.id} imageUrl={product.image_url ?? null} />
      )}

      {/* 로그인 유도 (비로그인 상태) */}
      {!user && (
        <div className="goguma-card p-5 mt-4 text-center">
          <p className="text-orange-600 text-sm mb-3">
            구매 문의는 로그인 후 이용할 수 있어요
          </p>
          <Link
            href="/auth/login"
            className="inline-block px-6 py-2 rounded-xl font-bold text-white text-sm"
            style={{ background: 'linear-gradient(90deg, #ea580c, #f97316)' }}
          >
            로그인하기
          </Link>
        </div>
      )}

      {/* 댓글 */}
      <CommentSection
        productId={product.id}
        currentUserId={user?.id ?? null}
        currentUserName={currentUserName}
        initialComments={comments}
        authorProfiles={authorProfiles}
      />

    </div>
  )
}
