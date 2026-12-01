import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { defaultGasImage, defaultGasVideo, fallbackImage, fallbackVideo } from '../components/mediaFallback'
import { gasMediaUrl } from '../modules/gasApi'
import { useAppDispatch, useAppSelector, useGasBusy } from '../modules/gasHooks'
import { loadGasFeed, setGasLike } from '../modules/gasStore'

export function ReelsPage() {
  const { id } = useParams()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { card: gas, source, error } = useAppSelector(state => state.gases.feed)
  const guest = useAppSelector(state => !state.auth.user)
  const busy = useGasBusy()
  const [likeError, setLikeError] = useState('')
  const gasId = id === undefined ? undefined : Number(id)
  const invalidId = gasId != null && (!Number.isSafeInteger(gasId) || gasId < 1)

  useEffect(() => {
    if (!invalidId) void dispatch(loadGasFeed({ gasId, guest }))
  }, [dispatch, gasId, guest, invalidId])

  async function nextGas(currentId: number) {
    setLikeError('')
    const result = await dispatch(loadGasFeed({ gasId: currentId, next: true, guest }))
    if (loadGasFeed.fulfilled.match(result) && result.payload.card) {
      navigate(`/feed/${result.payload.card.id}`)
    }
  }

  async function like(currentId: number, liked: 0 | 1) {
    setLikeError('')
    const result = await dispatch(setGasLike({ gasId: currentId, liked }))
    if (setGasLike.rejected.match(result)) {
      setLikeError(result.payload ?? 'Не удалось изменить лайк')
    } else {
      void dispatch(loadGasFeed({ gasId: currentId, guest }))
    }
  }

  if (invalidId || !gas) return <main className="empty-feed">
    {!busy && <><h1>{error || 'Газ не найден'}</h1><Link to="/gases" className="btn-filter">К списку газов</Link></>}
  </main>
  const liked = !guest && gas.is_liked === 1
  const image = gasMediaUrl(gas.image_url, defaultGasImage)
  return <main className="feed-page">
    <video key={gas.id} className="feed-video" src={gasMediaUrl(gas.video_url, defaultGasVideo)} poster={image} autoPlay muted loop playsInline onError={fallbackVideo}/>
    <img className="feed-img-fallback" src={image} alt="" onError={fallbackImage}/>
    <div className="feed-gradient"/>
    <div className="feed-overlay">
      <div className="feed-left">
        <Link className="feed-back" to="/gases">← К списку газов</Link>
        <h1 className="feed-gas-name">{gas.name}</h1>
        {source === 'mock' && <p className="feed-status">Демонстрационные данные</p>}
        {likeError && <p className="feed-status" role="alert">{likeError}</p>}
        {gas.description && <div className="feed-desc-wrap" key={gas.id}>
          <input type="checkbox" className="feed-desc-toggle" id={`desc-${gas.id}`} aria-label="Развернуть описание"/>
          <p className="feed-desc-short">{gas.description}</p><p className="feed-desc-full">{gas.description}</p>
          <label className="feed-desc-btn" htmlFor={`desc-${gas.id}`}><span className="more-label">Ещё ▾</span><span className="less-label">Скрыть ▴</span></label>
        </div>}
        {!!gas.attributes?.length && <details className="feed-attributes" key={`attributes-${gas.id}`}>
          <summary>Характеристики</summary>
          <dl>{gas.attributes.map(({ name, value }) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        </details>}
      </div>
      <div className="feed-right">
        <div className="feed-props">
          {gas.molar_mass != null && <div className="feed-prop"><span className="feed-prop-label">Молярная масса</span><span className="feed-prop-value">{gas.molar_mass.toFixed(3)} г/моль</span></div>}
          {gas.density != null && <div className="feed-prop"><span className="feed-prop-label">Плотность</span><span className="feed-prop-value">{gas.density.toFixed(4)} кг/м³</span></div>}
        </div>
        <div className="feed-like-form">
          <button type="button" className={`feed-like-btn ${liked ? 'liked' : ''}`}
            disabled={guest || busy} title={guest ? 'Войдите, чтобы поставить лайк' : undefined}
            aria-label={liked ? 'Снять лайк' : 'Поставить лайк'} aria-pressed={liked}
            onClick={() => { void like(gas.id, liked ? 0 : 1) }}>{liked ? '♥' : '♡'}</button>
          <span className="feed-like-count">{gas.likes_count}</span>
        </div>
        <button type="button" className="feed-next-btn" disabled={busy} onClick={() => { void nextGas(gas.id) }}>Следующий →</button>
      </div>
    </div>
  </main>
}
