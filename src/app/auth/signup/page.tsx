import Link from 'next/link'
import SignupForm from './SignupForm'

export default function SignupPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="goguma-card w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🍠</div>
          <h1 className="text-2xl font-bold text-orange-800">고구마마켓 회원가입</h1>
          <p className="text-orange-500 text-sm mt-1">따뜻한 거래를 시작해보세요!</p>
        </div>

        <SignupForm />

        <p className="text-center text-sm text-orange-500 mt-6">
          이미 계정이 있으신가요?{' '}
          <Link href="/auth/login" className="text-orange-700 font-semibold hover:underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  )
}
