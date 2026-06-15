'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
  '디지털/가전',
  '의류/잡화',
  '도서/음반',
  '생활/주방',
  '스포츠/레저',
  '취미/게임',
  '기타',
]

export default function NewProductForm({ userId }: { userId: string }) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('기타')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const parsedPrice = parseInt(price.replace(/,/g, ''), 10)
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError('가격을 올바르게 입력해주세요')
      return
    }

    setLoading(true)
    const supabase = createClient()

    const { error: insertError } = await supabase.from('products').insert({
      user_id: userId,
      title: title.trim(),
      description: description.trim() || null,
      price: parsedPrice,
      category,
    })

    setLoading(false)

    if (insertError) {
      setError('글 등록에 실패했어요. 다시 시도해주세요.')
      return
    }

    router.push('/')
    router.refresh()
  }

  function handlePriceChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    if (raw === '') { setPrice(''); return }
    setPrice(Number(raw).toLocaleString('ko-KR'))
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

      {/* 제목 */}
      <div>
        <label className="block text-sm font-semibold text-orange-700 mb-1">
          제목 <span className="text-red-400">*</span>
        </label>
        <input
          className="goguma-input"
          type="text"
          placeholder="예) 아이폰 15 팔아요"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={60}
          required
          disabled={loading}
        />
        <p className="text-xs text-orange-400 mt-1 text-right">{title.length}/60</p>
      </div>

      {/* 카테고리 + 가격 */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-semibold text-orange-700 mb-1">
            카테고리 <span className="text-red-400">*</span>
          </label>
          <select
            className="goguma-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={loading}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-orange-700 mb-1">
            가격 (원) <span className="text-red-400">*</span>
          </label>
          <input
            className="goguma-input"
            type="text"
            inputMode="numeric"
            placeholder="예) 50,000"
            value={price}
            onChange={handlePriceChange}
            required
            disabled={loading}
          />
        </div>
      </div>

      {/* 설명 */}
      <div>
        <label className="block text-sm font-semibold text-orange-700 mb-1">
          설명
        </label>
        <textarea
          className="goguma-input resize-none"
          placeholder="상품 상태, 구매 시기, 거래 방법 등을 자유롭게 적어주세요"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          maxLength={1000}
          disabled={loading}
        />
        <p className="text-xs text-orange-400 mt-1 text-right">{description.length}/1000</p>
      </div>

      {error && (
        <div className="text-sm px-4 py-3 rounded-xl bg-red-50 text-red-600 border border-red-200">
          {error}
        </div>
      )}

      <div className="flex gap-3 mt-1">
        <button
          type="button"
          className="flex-1 py-3 rounded-xl font-bold border-2 border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors"
          onClick={() => router.back()}
          disabled={loading}
        >
          취소
        </button>
        <button type="submit" className="goguma-btn flex-1" disabled={loading}>
          {loading ? '등록 중...' : '🍠 판매글 올리기'}
        </button>
      </div>

    </form>
  )
}
