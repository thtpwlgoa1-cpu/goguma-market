'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function LikeButton({
  productId,
  currentUserId,
  initialCount,
  initialLiked,
}: {
  productId: string
  currentUserId: string | null
  initialCount: number
  initialLiked: boolean
}) {
  const router = useRouter()
  const supabase = createClient()
  const [count, setCount] = useState(initialCount)
  const [liked, setLiked] = useState(initialLiked)
  const [loading, setLoading] = useState(false)

  async function handleToggle() {
    // 로그인 안 했으면 로그인 페이지로
    if (!currentUserId) {
      router.push('/auth/login')
      return
    }
    if (loading) return

    setLoading(true)

    if (liked) {
      // 이미 누른 좋아요 → 취소
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('product_id', productId)
        .eq('user_id', currentUserId)

      if (!error) {
        setLiked(false)
        setCount((c) => Math.max(0, c - 1))
      }
    } else {
      // 좋아요 누르기 (DB의 유니크 제약이 1인 1회를 보장)
      const { error } = await supabase
        .from('likes')
        .insert({ product_id: productId, user_id: currentUserId })

      if (!error) {
        setLiked(true)
        setCount((c) => c + 1)
      }
    }

    setLoading(false)
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      aria-pressed={liked}
      className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-2 transition-colors disabled:opacity-50 ${
        liked
          ? 'border-red-300 bg-red-50 text-red-500'
          : 'border-orange-200 text-orange-600 hover:bg-orange-50'
      }`}
    >
      <span className="text-lg">{liked ? '❤️' : '🤍'}</span>
      <span>좋아요</span>
      <span className={liked ? 'text-red-500' : 'text-orange-500'}>{count}</span>
    </button>
  )
}
