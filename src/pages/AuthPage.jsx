import { useState } from 'react'
import { CircleAlert, Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router'
import { ChoiceGroup, Field } from '@/components/shared/basics'
import { DishArch } from '@/components/shared/DishPhoto'
import { Button } from '@/components/ui/button'
import { AuthError } from '@/lib/auth'
import { useAuth, useLanguage } from '@/state/contexts'

const MIN_PASSWORD = 8
const emptyForm = { name: '', email: '', password: '', confirm: '', kitchen: '', area: '' }

// mode: "signup" أو "login"
export function AuthPage({ mode }) {
  const { t } = useLanguage()
  const { user, signUp, signIn } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState(emptyForm)
  const [role, setRole] = useState(location.state?.role ?? 'buyer')
  const [submitted, setSubmitted] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState(null)

  const signup = mode === 'signup'
  const seller = signup && role === 'seller'

  // بعد الدخول يرجع للصفحة اللي كان فيها، والبائع الجديد يروح لمطبخه
  if (user) {
    const target = signup && user.role === 'seller' ? '/kitchen' : (location.state?.from ?? '/')
    return <Navigate to={target} replace />
  }

  const copy = t.auth[mode]
  const checks = {
    name: form.name.trim() ? null : t.auth.nameError,
    kitchen: form.kitchen.trim() ? null : t.auth.kitchenError,
    area: form.area.trim() ? null : t.auth.areaError,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? null : t.auth.emailError,
    password: signup
      ? form.password.length >= MIN_PASSWORD ? null : t.auth.passwordShort(MIN_PASSWORD)
      : form.password ? null : t.auth.passwordEmpty,
    confirm: form.confirm && form.confirm === form.password ? null : t.auth.confirmError,
  }
  const fields = signup ? ['name', ...(seller ? ['kitchen', 'area'] : []), 'email', 'password', 'confirm'] : ['email', 'password']

  const field = (key) => ({
    id: `auth-${key}`,
    label: t.auth[key],
    value: form[key],
    onChange: (e) => {
      setForm({ ...form, [key]: e.target.value })
      setFailure(null)
    },
    error: submitted ? checks[key] : null,
  })

  const submit = async (e) => {
    e.preventDefault()
    if (pending) return
    setSubmitted(true)
    const invalid = fields.find((key) => checks[key])
    if (invalid) {
      document.getElementById(`auth-${invalid}`)?.focus()
      return
    }
    setPending(true)
    setFailure(null)
    try {
      await (signup ? signUp({ ...form, role }) : signIn(form))
    } catch (error) {
      setFailure(error instanceof AuthError ? error.message : 'unknown')
      setPending(false)
    }
  }

  const passwordType = visible ? 'text' : 'password'
  const toggle = (
    <Button variant="ghost" className="size-9" onClick={() => setVisible(!visible)} aria-label={visible ? t.auth.hide : t.auth.show} type="button">
      {visible ? <EyeOff /> : <Eye />}
    </Button>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
      <div className="grid overflow-hidden rounded-3xl border md:grid-cols-2">
        <div className="p-6 sm:p-10">
          <h1 className="text-3xl leading-tight font-black">{copy.title}</h1>
          <p className="mt-2 text-muted-foreground">{copy.text}</p>

          <form onSubmit={submit} noValidate className="mt-7 grid gap-5">
            {signup && (
              <>
                <ChoiceGroup
                  label={t.auth.role}
                  name="role"
                  value={role}
                  onChange={setRole}
                  options={Object.entries(t.auth.roles).map(([value, label]) => ({ value, label }))}
                />
                <Field {...field('name')} autoComplete="name" maxLength={60} />
              </>
            )}
            {seller && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field {...field('kitchen')} maxLength={60} />
                <Field {...field('area')} maxLength={60} />
              </div>
            )}
            <Field {...field('email')} type="email" autoComplete="email" dir="ltr" inputClassName="rtl:text-right" maxLength={254} />
            <Field
              {...field('password')}
              type={passwordType}
              autoComplete={signup ? 'new-password' : 'current-password'}
              hint={signup ? t.auth.passwordShort(MIN_PASSWORD) : null}
              maxLength={128}
              trailing={toggle}
            />
            {signup && <Field {...field('confirm')} type={passwordType} autoComplete="new-password" maxLength={128} />}

            {failure && (
              <p role="alert" className="flex items-center gap-2 rounded-lg bg-secondary p-3 text-sm font-semibold text-secondary-foreground">
                <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
                {t.auth.failures[failure]}
              </p>
            )}
            <Button type="submit" className="h-12 text-base" disabled={pending}>{pending ? t.auth.pending : copy.submit}</Button>
          </form>

          <p className="mt-5 text-sm">
            {copy.switchText}{' '}
            <Link to={signup ? '/login' : '/signup'} state={location.state} replace className="font-bold text-primary underline underline-offset-4">
              {copy.switchLink}
            </Link>
          </p>
          <p className="mt-6 border-t pt-4 text-xs leading-relaxed text-muted-foreground">{t.auth.demo}</p>
        </div>

        <div className="hidden flex-col justify-between gap-10 overflow-hidden bg-primary px-10 pt-10 text-primary-foreground md:flex">
          <div>
            <p className="font-heading text-3xl leading-snug font-black text-balance">{t.auth.panelTitle}</p>
            <p className="mt-3 max-w-sm leading-relaxed">{t.auth.panelText}</p>
          </div>
          <DishArch name={signup ? 'feteer' : 'koshari'} className="rise h-64 w-64 self-center rounded-b-none" />
        </div>
      </div>
    </div>
  )
}
