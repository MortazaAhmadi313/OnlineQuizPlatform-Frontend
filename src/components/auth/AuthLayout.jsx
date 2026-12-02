import { Link } from 'react-router-dom'
import { BookOpenCheck, ArrowRight } from 'lucide-react'
import { useLanguage } from '../../contexts/LanguageContext'

function AuthLayout({ children, footer, isRegister = false }) {
  const { isDari } = useLanguage()

  const text = {
    welcomeBack: isDari ? 'خوش آمدید!' : 'Welcome Back!',
    hello: isDari ? 'سلام، خوش آمدید!' : 'Hello, Welcome!',
    signInMessage: isDari
      ? 'حساب کاربری دارید؟ وارد شوید و یادگیری خود را ادامه دهید.'
      : 'Already have an account? Sign in and continue your learning journey.',
    joinMessage: isDari
      ? 'به جامعه آموزشی ما بپیوندید و توانایی‌های خود را کشف کنید.'
      : 'Join our learning community and discover your potential.',
    login: isDari ? 'ورود' : 'Login',
    register: isDari ? 'ثبت نام' : 'Register',
    brand: isDari ? 'آزمون آنلاین' : 'Online Quiz',
  }

  return (
    <main
      dir="ltr"
      className="flex min-h-screen items-center justify-center bg-[#eef1f8] px-4 py-8"
    >
      {/* Main Card */}
      <div className="relative min-h-[460px] w-full max-w-[850px] overflow-hidden rounded-[20px] bg-white shadow-[0_15px_50px_rgba(30,41,59,0.12)]">

        {/* Animated Blue Panel */}
        <section
          className={`absolute inset-y-0 z-20 hidden w-[40%] items-center justify-center overflow-hidden bg-[#6288ea] text-white transition-transform duration-700 ease-in-out lg:flex ${
            isRegister ? 'translate-x-[150%]' : 'translate-x-0'
          }`}
          style={{
            borderRadius: isRegister
              ? '48% 0 0 48% / 50% 0 0 50%'
              : '0 48% 48% 0 / 0 50% 50% 0',
          }}
        >
          <div
            dir={isDari ? 'rtl' : 'ltr'}
            className="max-w-[340px] px-6 text-center"
          >
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <BookOpenCheck size={21} />
            </div>

            <h2 className="text-xl font-bold tracking-tight">
              {isRegister ? text.welcomeBack : text.hello}
            </h2>

            <p className="mt-2 text-xs leading-5 text-white/90">
              {isRegister ? text.signInMessage : text.joinMessage}
            </p>

            <Link
              to={isRegister ? '/login' : '/register'}
              className="auth-panel-switch mt-4 inline-flex min-w-[150px] items-center justify-center gap-2 rounded-lg border border-white/90 px-5 py-2 text-sm font-semibold transition duration-300 hover:bg-white hover:text-indigo-600"
            >
              {isRegister ? text.login : text.register}
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        {/* Form Area */}
        <section
          className={`relative flex min-h-[460px] w-full items-center justify-center px-5 py-5 transition-transform duration-700 ease-in-out sm:px-8 lg:absolute lg:inset-y-0 lg:w-[60%] lg:px-10 ${
            isRegister ? 'lg:translate-x-0' : 'lg:translate-x-[66.6667%]'
          }`}
        >
          <div
            dir={isDari ? 'rtl' : 'ltr'}
            className="w-full max-w-[340px]"
          >
            {/* Mobile Logo */}
            <div className="mb-3 flex items-center justify-center gap-2 lg:hidden">
              <BookOpenCheck className="text-indigo-600" size={19} />

              <span className="text-sm font-bold text-slate-800">
                {text.brand}
              </span>
            </div>

            {children}
          </div>
        </section>
      </div>

      {/* Footer */}
      {footer && (
        <div
          dir={isDari ? 'rtl' : 'ltr'}
          className="fixed bottom-3 left-0 right-0 px-4 text-center text-[10px] text-slate-400"
        >
          {footer}
        </div>
      )}
    </main>
  )
}

export default AuthLayout