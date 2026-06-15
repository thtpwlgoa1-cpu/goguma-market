import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import EditProductForm from './EditProductForm'

export default async function EditProductPage({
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
  if (!user) redirect('/auth/login')
  if (user.id !== product.user_id) redirect(`/products/${id}`)

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="goguma-card p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">✏️</div>
          <h1 className="text-2xl font-bold text-orange-800">판매글 수정</h1>
          <p className="text-orange-500 text-sm mt-1">내용을 수정하고 저장해주세요</p>
        </div>
        <EditProductForm product={product} />
      </div>
    </div>
  )
}
