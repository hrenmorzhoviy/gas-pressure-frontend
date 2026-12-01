import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MassFilter } from '../components/MassFilter'
import { fallbackImage, gasPlaceholder } from '../components/mediaFallback'
import { gasMediaUrl } from '../modules/gasApi'
import { useAppDispatch, useAppSelector, useGasBusy } from '../modules/gasHooks'
import { applyMassFilter, changeMassFilter, deleteGas, loadGasCatalog } from '../modules/gasStore'

export function CatalogPage() {
  const dispatch = useAppDispatch()
  const { filter, filterInput, bounds, catalog } = useAppSelector(state => state.gases)
  const guest = useAppSelector(state => !state.auth.user)
  const busy = useGasBusy()
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    void dispatch(loadGasCatalog({ filter, guest }))
  }, [dispatch, filter, guest])

  async function removeGas(gasId: number) {
    setDeleteError('')
    const result = await dispatch(deleteGas(gasId))
    if (deleteGas.rejected.match(result)) {
      setDeleteError(result.payload ?? 'Не удалось удалить карточку')
    } else {
      void dispatch(loadGasCatalog({ filter, guest }))
    }
  }

  const range = filterInput ?? bounds
  return <main>
    <h1 className="page-title">Газы</h1>
    {catalog.source === 'mock' && !busy && <p className="catalog-status">Демонстрационные данные</p>}
    {(catalog.error || deleteError) && <p className="catalog-status form-message" role="alert">{catalog.error || deleteError}</p>}
    {bounds && range && <MassFilter value={range} bounds={bounds} disabled={busy}
      onChange={value => dispatch(changeMassFilter(value))}
      onApply={() => dispatch(applyMassFilter({ ...range }))}/>}
    <div className="gases-grid" aria-live="polite">
      {catalog.cards.map(gas => <div className="gas-card-wrap" key={gas.id}>
        <Link className="gas-card-link" to={`/feed/${gas.id}`}>
          <article className="gas-card">
            <img className="gas-card-img" src={gasMediaUrl(gas.image_url, gasPlaceholder)} onError={fallbackImage} alt={gas.name}/>
            <div className="gas-card-body">
              <h2 className="gas-card-name">{gas.name}</h2>
              {gas.molar_mass != null && <p className="gas-card-meta">М = {gas.molar_mass.toFixed(3)} г/моль</p>}
              {gas.density != null && <p className="gas-card-meta">ρ = {gas.density.toFixed(4)} кг/м³</p>}
              <div className="gas-card-likes" aria-label={`Лайков: ${gas.likes_count}`}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>{gas.likes_count}</div>
            </div>
          </article>
        </Link>
        {!guest && gas.is_creator === 1 && <button className="btn-filter gas-delete" type="button"
          disabled={busy} aria-label={`Удалить ${gas.name}`} onClick={() => { void removeGas(gas.id) }}>
          Удалить
        </button>}
      </div>)}
      {!busy && !catalog.error && !catalog.cards.length && <p className="empty-state">Газы не найдены</p>}
    </div>
  </main>
}
