'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

type Profile = {
  nickname: string | null
  bio: string | null
  avatar_url: string | null
}

// 저장된 사진 주소에서 저장소 안 경로만 뽑아내기 (삭제할 때 필요)
function getStoragePath(url: string): string | null {
  const marker = '/avatars/'
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return url.substring(idx + marker.length)
}

export default function ProfileForm({
  userId,
  initialProfile,
}: {
  userId: string
  initialProfile: Profile
}) {
  const router = useRouter()
  const [nickname, setNickname] = useState(initialProfile.nickname ?? '')
  const [bio, setBio] = useState(initialProfile.bio ?? '')
  // 현재 저장돼 있는 사진 주소
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialProfile.avatar_url)
  // 새로 고른 사진 파일 + 미리보기
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  // 화면에 보여줄 사진 (미리보기 우선)
  const shownAvatar = avatarPreview ?? avatarUrl

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('사진 크기는 5MB 이하여야 해요')
      return
    }
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
    setError(null)
    setDone(false)
  }

  // 사진 삭제 (Delete) — 저장소에서도 지우고 프로필에서도 비움
  async function handleImageDelete() {
    setError(null)

    // 아직 저장 안 한 새 사진만 고른 상태면 그것만 취소 (저장소에 올라간 게 없음)
    if (!avatarUrl) {
      setAvatarFile(null)
      setAvatarPreview(null)
      return
    }

    if (!confirm('프로필 사진을 삭제할까요?')) return

    setLoading(true)
    const supabase = createClient()

    // 저장소에 올라가 있는 사진이면 파일도 삭제
    if (avatarUrl) {
      const path = getStoragePath(avatarUrl)
      if (path) {
        await supabase.storage.from('avatars').remove([path])
      }
    }

    // 프로필 표에서 사진 주소 비우기
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: null, updated_at: new Date().toISOString() })
      .eq('id', userId)

    setLoading(false)

    if (updateError) {
      setError('사진 삭제에 실패했어요. 다시 시도해주세요.')
      return
    }

    setAvatarUrl(null)
    setAvatarFile(null)
    setAvatarPreview(null)
    router.refresh()
  }

  // 저장 (Create / Update) — 닉네임·자기소개·사진을 한 번에 저장
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setDone(false)
    setLoading(true)

    const supabase = createClient()
    let newAvatarUrl = avatarUrl

    // 새로 고른 사진이 있으면 먼저 저장소에 업로드
    if (avatarFile) {
      const ext = avatarFile.name.split('.').pop()
      const path = `${userId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, avatarFile)

      if (uploadError) {
        setError('사진 업로드에 실패했어요. 다시 시도해주세요.')
        setLoading(false)
        return
      }

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(path)

      // 기존에 쓰던 사진이 있으면 저장소에서 정리 (용량 아끼기)
      if (avatarUrl) {
        const oldPath = getStoragePath(avatarUrl)
        if (oldPath) await supabase.storage.from('avatars').remove([oldPath])
      }

      newAvatarUrl = publicUrl
    }

    // 프로필 표에 저장 (있으면 수정, 없으면 새로 만듦)
    const { error: upsertError } = await supabase.from('profiles').upsert({
      id: userId,
      nickname: nickname.trim() || null,
      bio: bio.trim() || null,
      avatar_url: newAvatarUrl,
      updated_at: new Date().toISOString(),
    })

    setLoading(false)

    if (upsertError) {
      setError('저장에 실패했어요. 다시 시도해주세요.')
      return
    }

    setAvatarUrl(newAvatarUrl)
    setAvatarFile(null)
    setAvatarPreview(null)
    setDone(true)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

      {/* 프로필 사진 */}
      <div className="flex flex-col items-center gap-3">
        <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-orange-200 bg-orange-50 flex items-center justify-center text-4xl">
          {shownAvatar ? (
            <img src={shownAvatar} alt="프로필 사진" className="w-full h-full object-cover" />
          ) : (
            <span>🍠</span>
          )}
        </div>
        <div className="flex gap-2">
          <label className="px-4 py-2 rounded-xl text-sm font-bold border-2 border-orange-300 text-orange-700 hover:bg-orange-50 transition-colors cursor-pointer">
            📷 사진 바꾸기
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
              disabled={loading}
            />
          </label>
          {shownAvatar && (
            <button
              type="button"
              onClick={handleImageDelete}
              disabled={loading}
              className="px-4 py-2 rounded-xl text-sm font-bold border-2 border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              🗑️ 삭제
            </button>
          )}
        </div>
        <p className="text-xs text-orange-300">JPG · PNG · WEBP · 최대 5MB</p>
      </div>

      {/* 닉네임 */}
      <div>
        <label className="block text-sm font-semibold text-orange-700 mb-1">닉네임</label>
        <input
          className="goguma-input"
          type="text"
          placeholder="예) 고구마러버"
          value={nickname}
          onChange={(e) => { setNickname(e.target.value); setDone(false) }}
          maxLength={20}
          disabled={loading}
        />
        <p className="text-xs text-orange-400 mt-1 text-right">{nickname.length}/20</p>
      </div>

      {/* 자기소개 */}
      <div>
        <label className="block text-sm font-semibold text-orange-700 mb-1">자기소개</label>
        <textarea
          className="goguma-input resize-none"
          placeholder="이웃에게 나를 소개해보세요. 어떤 물건을 주로 파는지, 거래 방식 등을 적으면 좋아요!"
          value={bio}
          onChange={(e) => { setBio(e.target.value); setDone(false) }}
          rows={4}
          maxLength={300}
          disabled={loading}
        />
        <p className="text-xs text-orange-400 mt-1 text-right">{bio.length}/300</p>
      </div>

      {error && (
        <div className="text-sm px-4 py-3 rounded-xl bg-red-50 text-red-600 border border-red-200">
          {error}
        </div>
      )}
      {done && (
        <div className="text-sm px-4 py-3 rounded-xl bg-green-50 text-green-600 border border-green-200">
          ✅ 프로필을 저장했어요!
        </div>
      )}

      <button type="submit" className="goguma-btn" disabled={loading}>
        {loading ? '저장 중...' : '🍠 프로필 저장하기'}
      </button>
    </form>
  )
}
