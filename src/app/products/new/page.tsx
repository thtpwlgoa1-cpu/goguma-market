import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import NewProductForm from './NewProductForm'

export default async function NewProductPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="goguma-card p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🍠</div>
          <h1 className="text-2xl font-bold text-orange-800">판매글 작성</h1>
          <p className="text-orange-500 text-sm mt-1">팔고 싶은 물건 정보를 입력해주세요</p>
        </div>
        <NewProductForm userId={user.id} />
      </div>
    </div>
  )
}
