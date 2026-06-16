'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

function getStoragePath(url: string): string | null {
  const marker = '/product-images/'
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return url.substring(idx + marker.length)
}

export default function EditDeleteButtons({
  productId,
  imageUrl,
}: {
  productId: string
  imageUrl: string | null
}) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm('정말 삭제할까요? 삭제한 글은 되돌릴 수 없어요.')) return

    setDeleting(true)
    const supabase = createClient()

    // 사진이 있으면 저장소에서도 삭제
    if (imageUrl) {
      const path = getStoragePath(imageUrl)
      if (path) {
        await supabase.storage.from('product-images').remove([path])
      }
    }

    const { error } = await supabase.from('products').delete().eq('id', productId)

    if (error) {
      alert('삭제에 실패했어요. 다시 시도해주세요.')
      setDeleting(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex gap-3 mt-6">
      <Link
        href={`/products/${productId}/edit`}
        className="flex-1 py-3 rounded-xl font-bold text-center border-2 border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors"
      >
        ✏️ 수정하기
      </Link>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="flex-1 py-3 rounded-xl font-bold border-2 border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
      >
        {deleting ? '삭제 중...' : '🗑️ 삭제하기'}
      </button>
    </div>
  )
}
