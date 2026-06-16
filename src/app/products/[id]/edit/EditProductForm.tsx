'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

const CATEGORIES = [
  '디지털/가전',
  '의류/잡화',
  '도서/음반',
  '생활/주방',
  '스포츠/레저',
  '취미/게임',
  '기타',
]

type Product = {
  id: string
  user_id: string
  title: string
  description: string | null
  price: number
  category: string
  is_sold: boolean
  image_url: string | null
}

function getStoragePath(url: string): string | null {
  const marker = '/product-images/'
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return url.substring(idx + marker.length)
}

export default function EditProductForm({ product }: { product: Product }) {
  const router = useRouter()
  const [title, setTitle] = useState(product.title)
  const [category, setCategory] = useState(product.category)
  const [price, setPrice] = useState(product.price.toLocaleString('ko-KR'))
  const [description, setDescription] = useState(product.description ?? '')
  const [isSold, setIsSold] = useState(product.is_sold)
  const [imageFile, setImageFile] = useState<File | null>(null)
  // imagePreview: 화면에 보여줄 이미지 URL (기존 이미지 or 새로 선택한 미리보기)
  const [imagePreview, setImagePreview] = useState<string | null>(product.image_url)
  // imageRemoved: 기존 이미지를 X 눌러서 제거했는지
  const [imageRemoved, setImageRemoved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('사진 크기는 5MB 이하여야 해요')
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setImageRemoved(false)
    setError(null)
  }

  function handleImageRemove() {
    setImageFile(null)
    setImagePreview(null)
    setImageRemoved(true)
  }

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

    let newImageUrl: string | null | undefined = undefined // undefined = 변경 없음

    if (imageFile) {
      // 새 사진 업로드
      const ext = imageFile.name.split('.').pop()
      const path = `${product.user_id}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(path, imageFile)

      if (uploadError) {
        setError('사진 업로드에 실패했어요. 다시 시도해주세요.')
        setLoading(false)
        return
      }

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(path)
      newImageUrl = publicUrl

      // 기존 사진이 있으면 저장소에서 삭제
      if (product.image_url) {
        const oldPath = getStoragePath(product.image_url)
        if (oldPath) {
          await supabase.storage.from('product-images').remove([oldPath])
        }
      }
    } else if (imageRemoved && product.image_url) {
      // 사진 제거됨
      newImageUrl = null
      const oldPath = getStoragePath(product.image_url)
      if (oldPath) {
        await supabase.storage.from('product-images').remove([oldPath])
      }
    }

    const updateData: Record<string, unknown> = {
      title: title.trim(),
      description: description.trim() || null,
      price: parsedPrice,
      category,
      is_sold: isSold,
    }
    if (newImageUrl !== undefined) {
      updateData.image_url = newImageUrl
    }

    const { error: updateError } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', product.id)

    setLoading(false)

    if (updateError) {
      setError('수정에 실패했어요. 다시 시도해주세요.')
      return
    }

    router.push(`/products/${product.id}`)
    router.refresh()
  }

  function handlePriceChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9]/g, '')
    if (raw === '') { setPrice(''); return }
    setPrice(Number(raw).toLocaleString('ko-KR'))
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

      {/* 사진 */}
      <div>
        <label className="block text-sm font-semibold text-orange-700 mb-1">
          사진 <span className="text-orange-400 font-normal text-xs">(선택 · 최대 5MB)</span>
        </label>
        {imagePreview ? (
          <div className="relative w-full rounded-xl overflow-hidden border-2 border-orange-200" style={{ aspectRatio: '16/9' }}>
            <img src={imagePreview} alt="상품 사진" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={handleImageRemove}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors text-lg leading-none"
              disabled={loading}
            >
              ×
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed border-orange-200 bg-orange-50 cursor-pointer hover:bg-orange-100 transition-colors" style={{ aspectRatio: '16/9' }}>
            <span className="text-3xl mb-2">📷</span>
            <span className="text-sm text-orange-500 font-medium">클릭해서 사진 추가</span>
            <span className="text-xs text-orange-300 mt-1">JPG · PNG · WEBP</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
              disabled={loading}
            />
          </label>
        )}
      </div>

      {/* 제목 */}
      <div>
        <label className="block text-sm font-semibold text-orange-700 mb-1">
          제목 <span className="text-red-400">*</span>
        </label>
        <input
          className="goguma-input"
          type="text"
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
            value={price}
            onChange={handlePriceChange}
            required
            disabled={loading}
          />
        </div>
      </div>

      {/* 설명 */}
      <div>
        <label className="block text-sm font-semibold text-orange-700 mb-1">설명</label>
        <textarea
          className="goguma-input resize-none"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          maxLength={1000}
          disabled={loading}
        />
        <p className="text-xs text-orange-400 mt-1 text-right">{description.length}/1000</p>
      </div>

      {/* 판매완료 토글 */}
      <label className="flex items-center gap-3 cursor-pointer select-none">
        <div
          onClick={() => setIsSold(!isSold)}
          className={`w-12 h-6 rounded-full transition-colors relative ${isSold ? 'bg-orange-500' : 'bg-gray-200'}`}
        >
          <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${isSold ? 'translate-x-7' : 'translate-x-1'}`} />
        </div>
        <span className="text-sm font-semibold text-orange-700">
          {isSold ? '✅ 판매완료로 표시됨' : '판매중 (판매완료로 바꾸려면 켜주세요)'}
        </span>
      </label>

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
          {loading ? '저장 중...' : '💾 저장하기'}
        </button>
      </div>

    </form>
  )
}
