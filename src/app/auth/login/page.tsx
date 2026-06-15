import Link from 'next/link'
import LoginForm from './LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="goguma-card w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">☀️</div>
          <h1 className="text-2xl font-bold text-orange-800">다시 오셨군요!</h1>
          <p className="text-orange-500 text-sm mt-1">고구마마켓에 로그인하세요</p>
        </div>

        <LoginForm />

        <p className="text-center text-sm text-orange-500 mt-6">
          아직 계정이 없으신가요?{' '}
          <Link href="/auth/signup" className="text-orange-700 font-semibold hover:underline">
            회원가입
          </Link>
        </p>
      </div>
    </div>
  )
}
