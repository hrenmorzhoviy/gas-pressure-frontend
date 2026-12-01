import { useState } from 'react'
import { Nav } from 'react-bootstrap'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector, useGasBusy } from '../modules/gasHooks'
import { apiMessage, apiStatus, sessionApi } from '../modules/gasApi'
import { authSettled, authStarted, signedOut } from '../modules/gasStore'
import { isPagesDemo } from '../modules/gasMode'

export function TabBar() {
  const user = useAppSelector(state => state.auth.user)
  const dispatch = useAppDispatch()
  const busy = useGasBusy()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  async function logout() {
    dispatch(authStarted())
    setError('')
    try {
      try {
        await sessionApi.post('/api/users/logout')
      } catch (error) {
        if (apiStatus(error) !== 401) throw error
      }
      dispatch(signedOut())
      navigate('/gases', { replace: true })
    } catch (error) {
      setError(apiMessage(error))
    } finally {
      dispatch(authSettled())
    }
  }

  const userIcon = <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>
  return <>
    {error && <p className="logout-error form-message" role="alert">{error}</p>}
    <Nav as="nav" className="bottom-nav" aria-label="Основная навигация">
      <Nav.Link as={NavLink} to="/feed" disabled={busy} className="nav-item"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>Лента</Nav.Link>
      <Nav.Link as={NavLink} to="/add" disabled={isPagesDemo || !user || busy} className="nav-item"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>Добавить</Nav.Link>
      <Nav.Link as={NavLink} to="/gases" disabled={busy} className="nav-item"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Газы</Nav.Link>
      {user
        ? <button type="button" className="nav-item logout-button" disabled={busy} onClick={logout}>{userIcon}Выход</button>
        : <Nav.Link as={NavLink} to="/login" disabled={isPagesDemo || busy} className="nav-item">{userIcon}Вход</Nav.Link>}
    </Nav>
  </>
}
