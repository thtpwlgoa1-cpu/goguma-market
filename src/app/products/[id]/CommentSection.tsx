'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/client'

export type Comment = {
  id: string
  user_id: string
  author_name: string
  content: string
  created_at: string
  updated_at: string | null
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export type AuthorProfile = {
  nickname: string | null
  avatar_url: string | null
}

export default function CommentSection({
  productId,
  currentUserId,
  currentUserName,
  initialComments,
  authorProfiles,
}: {
  productId: string
  currentUserId: string | null
  currentUserName: string | null
  initialComments: Comment[]
  authorProfiles: Record<string, AuthorProfile>
}) {
  const supabase = createClient()
  const [comments, setComments] = useState<Comment[]>(initialComments)

  // 새 댓글 작성용
  const [newContent, setNewContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 수정용
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const [error, setError] = useState<string | null>(null)

  // 댓글 작성 (Create)
  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const content = newContent.trim()
    if (!content) return
    if (!currentUserId || !currentUserName) return

    setSubmitting(true)
    const { data, error } = await supabase
      .from('comments')
      .insert({
        product_id: productId,
        user_id: currentUserId,
        author_name: currentUserName,
        content,
      })
      .select()
      .single()
    setSubmitting(false)

    if (error || !data) {
      setError('댓글 등록에 실패했어요. 다시 시도해주세요.')
      return
    }

    setComments((prev) => [...prev, data as Comment])
    setNewContent('')
  }

  // 수정 시작
  function startEdit(c: Comment) {
    setEditingId(c.id)
    setEditContent(c.content)
    setError(null)
  }

  // 수정 저장 (Update)
  async function handleUpdate(id: string) {
    setError(null)
    const content = editContent.trim()
    if (!content) return

    setSavingEdit(true)
    const { data, error } = await supabase
      .from('comments')
      .update({ content, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    setSavingEdit(false)

    if (error || !data) {
      setError('댓글 수정에 실패했어요. 다시 시도해주세요.')
      return
    }

    setComments((prev) => prev.map((c) => (c.id === id ? (data as Comment) : c)))
    setEditingId(null)
    setEditContent('')
  }

  // 삭제 (Delete)
  async function handleDelete(id: string) {
    if (!confirm('이 댓글을 삭제할까요?')) return
    setError(null)

    const { error } = await supabase.from('comments').delete().eq('id', id)
    if (error) {
      setError('댓글 삭제에 실패했어요. 다시 시도해주세요.')
      return
    }

    setComments((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <div className="goguma-card p-6 mt-4">
      <h2 className="text-lg font-bold text-orange-900 mb-4">
        댓글 <span className="text-orange-500">{comments.length}</span>
      </h2>

      {/* 댓글 목록 */}
      {comments.length === 0 ? (
        <p className="text-orange-300 text-sm mb-5">
          아직 댓글이 없어요. 첫 댓글을 남겨보세요!
        </p>
      ) : (
        <ul className="flex flex-col gap-4 mb-5">
          {comments.map((c) => {
            const isMine = currentUserId === c.user_id
            const isEditing = editingId === c.id
            const prof = authorProfiles[c.user_id]
            const name = prof?.nickname?.trim() || c.author_name
            const avatar = prof?.avatar_url
            return (
              <li key={c.id} className="border-b border-orange-50 pb-4 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <Link
                      href={`/users/${c.user_id}`}
                      className="w-7 h-7 rounded-full overflow-hidden bg-orange-50 flex items-center justify-center text-xs shrink-0 no-underline"
                    >
                      {avatar ? (
                        <img src={avatar} alt={name} className="w-full h-full object-cover" />
                      ) : (
                        <span>🍠</span>
                      )}
                    </Link>
                    <Link
                      href={`/users/${c.user_id}`}
                      className="text-sm font-semibold text-orange-800 no-underline hover:text-orange-600 transition-colors truncate"
                    >
                      {name}
                    </Link>
                    {isMine && (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 shrink-0">
                        나
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-orange-300 shrink-0">
                    {formatDate(c.created_at)}
                    {c.updated_at && ' (수정됨)'}
                  </span>
                </div>

                {isEditing ? (
                  <div className="mt-2">
                    <textarea
                      className="goguma-input resize-none"
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={3}
                      maxLength={500}
                      disabled={savingEdit}
                    />
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleUpdate(c.id)}
                        disabled={savingEdit}
                        className="px-4 py-1.5 rounded-lg text-sm font-bold text-white disabled:opacity-50"
                        style={{ background: 'linear-gradient(90deg, #ea580c, #f97316)' }}
                      >
                        {savingEdit ? '저장 중...' : '저장'}
                      </button>
                      <button
                        onClick={() => { setEditingId(null); setEditContent('') }}
                        disabled={savingEdit}
                        className="px-4 py-1.5 rounded-lg text-sm font-medium border border-orange-200 text-orange-600 hover:bg-orange-50"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-orange-800 text-sm leading-relaxed whitespace-pre-wrap">
                      {c.content}
                    </p>
                    {isMine && (
                      <div className="flex gap-3 mt-2">
                        <button
                          onClick={() => startEdit(c)}
                          className="text-xs font-medium text-orange-500 hover:text-orange-700"
                        >
                          수정
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="text-xs font-medium text-red-400 hover:text-red-600"
                        >
                          삭제
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {error && (
        <div className="text-sm px-4 py-3 rounded-xl bg-red-50 text-red-600 border border-red-200 mb-3">
          {error}
        </div>
      )}

      {/* 댓글 작성 폼 */}
      {currentUserId ? (
        <form onSubmit={handleCreate} className="flex flex-col gap-2">
          <textarea
            className="goguma-input resize-none"
            placeholder="따뜻한 댓글을 남겨주세요 🍠"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={3}
            maxLength={500}
            disabled={submitting}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-orange-400">{newContent.length}/500</span>
            <button
              type="submit"
              className="goguma-btn px-6"
              disabled={submitting || !newContent.trim()}
            >
              {submitting ? '등록 중...' : '댓글 등록'}
            </button>
          </div>
        </form>
      ) : (
        <div className="text-center py-4">
          <p className="text-orange-600 text-sm mb-3">
            댓글을 남기려면 로그인이 필요해요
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
    </div>
  )
}
