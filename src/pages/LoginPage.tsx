import { useState } from 'react'
import type { SubmitEventHandler } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { apiMessage, sessionApi } from '../modules/gasApi'
import type { GasUser } from '../modules/gasApi'
import { authSettled, authStarted, signedIn } from '../modules/gasStore'
import { useAppDispatch, useAppSelector, useGasBusy } from '../modules/gasHooks'

export function LoginPage() {
  const user = useAppSelector(state => state.auth.user)
  const dispatch = useAppDispatch()
  const busy = useGasBusy()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  const login: SubmitEventHandler<HTMLFormElement> = async event => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    dispatch(authStarted())
    try {
      const { data } = await sessionApi.post<GasUser>('/api/users/login', {
        username: String(form.get('username')).trim(),
        password: String(form.get('password')),
      })
      dispatch(signedIn({ id: data.id, username: data.username }))
      navigate('/gases', { replace: true })
    } catch (error) {
      setError(apiMessage(error))
    } finally {
      dispatch(authSettled())
    }
  }

  if (user) return <Navigate to="/gases" replace />
  return <main className="add-page login-page">
    <h1 className="page-title">Вход</h1>
    {error && <p className="form-message" role="alert">{error}</p>}
    <form onSubmit={login}>
      <label className="field-label" htmlFor="username">Имя пользователя</label>
      <input className="add-input" id="username" name="username" autoComplete="username" required minLength={3} maxLength={50} />
      <label className="field-label" htmlFor="password">Пароль</label>
      <input className="add-input" id="password" name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={128} />
      <button type="submit" className="btn-filter" disabled={busy}>Войти</button>
    </form>
  </main>
}
