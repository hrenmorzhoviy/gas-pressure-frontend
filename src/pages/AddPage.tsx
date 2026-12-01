import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, SubmitEventHandler } from 'react'
import { useNavigate } from 'react-router-dom'
import { defaultGasImage, defaultGasVideo, fallbackImage, fallbackVideo } from '../components/mediaFallback'
import type { GasCard } from '../generated'
import { gasMediaUrl } from '../modules/gasApi'
import { useAppDispatch, useGasBusy } from '../modules/gasHooks'
import { loadGasDraft, publishGas, saveGasDraft } from '../modules/gasStore'

export function AddPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const busy = useGasBusy()
  const [draft, setDraft] = useState<GasCard | null>()
  const [name, setName] = useState('')
  const [image, setImage] = useState<File>()
  const [video, setVideo] = useState<File>()
  const [imagePreview, setImagePreview] = useState('')
  const [videoPreview, setVideoPreview] = useState('')
  const [error, setError] = useState('')
  const [attributes, setAttributes] = useState<{ key: number; name: string; value: string }[]>([])
  const attributeKey = useRef(0)

  useEffect(() => {
    let active = true
    void dispatch(loadGasDraft()).then(result => {
      if (!active) return
      if (loadGasDraft.fulfilled.match(result)) setDraft(result.payload)
      else setError(result.payload ?? 'Не удалось загрузить черновик')
    })
    return () => { active = false }
  }, [dispatch])

  useEffect(() => () => { if (imagePreview) URL.revokeObjectURL(imagePreview) }, [imagePreview])
  useEffect(() => () => { if (videoPreview) URL.revokeObjectURL(videoPreview) }, [videoPreview])

  function chooseMedia(event: ChangeEvent<HTMLInputElement>, kind: 'image' | 'video') {
    const file = event.target.files?.[0]
    if (!file) return
    event.currentTarget.value = ''
    if (!file.size || !file.type.startsWith(`${kind}/`)) {
      setError('Выберите непустой файл подходящего типа.')
      return
    }
    setError('')
    const preview = URL.createObjectURL(file)
    if (kind === 'image') {
      setImage(file)
      setImagePreview(preview)
    } else {
      setVideo(file)
      setVideoPreview(preview)
    }
  }

  const save: SubmitEventHandler<HTMLFormElement> = async event => {
    event.preventDefault()
    if (!name.trim()) return setError('Введите название газа.')
    setError('')
    const result = await dispatch(saveGasDraft({ name: name.trim(), image, video }))
    if (saveGasDraft.fulfilled.match(result)) setDraft(result.payload)
    else setError(result.payload ?? 'Не удалось добавить газ')
  }

  const publish: SubmitEventHandler<HTMLFormElement> = async event => {
    event.preventDefault()
    if (!draft) return
    const form = new FormData(event.currentTarget)
    const description = String(form.get('description')).trim()
    if (!description) return setError('Введите описание газа.')
    const entries = attributes.map(({ name, value }) => ({ name: name.trim(), value: value.trim() }))
    if (entries.some(entry => !entry.name || !entry.value)) {
      return setError('Заполните название и значение каждой характеристики.')
    }
    if (new Set(entries.map(entry => entry.name)).size !== entries.length) {
      return setError('Названия характеристик должны различаться.')
    }
    setError('')
    const result = await dispatch(publishGas({
      gasId: draft.id,
      publication: {
        description,
        molar_mass: Number(form.get('molar_mass')),
        density: Number(form.get('density')),
        attributes: entries,
      },
    }))
    if (publishGas.fulfilled.match(result)) navigate(`/feed/${result.payload.id}`)
    else setError(result.payload ?? 'Не удалось опубликовать газ')
  }

  function editAttribute(key: number, field: 'name' | 'value', value: string) {
    setAttributes(current => current.map(entry => entry.key === key ? { ...entry, [field]: value } : entry))
  }

  return <main className="add-page">
    <h1 className="page-title">{draft ? 'Публикация газа' : 'Новый газ'}</h1>
    {error && <p className="form-message" role="alert">{error}</p>}
    {draft !== undefined && <form key={draft?.id ?? 'new'} onSubmit={draft ? publish : save}>
      <fieldset disabled={busy}>
        <div className="add-media-grid">
          <section className="add-section">
            <h2>Изображение</h2>
            <img className="add-preview" onError={fallbackImage} alt={draft?.name ?? 'Предпросмотр изображения'}
              src={imagePreview || gasMediaUrl(draft?.image_url ?? '', defaultGasImage)} />
            {!draft && <label className="file-field-custom">
              <input type="file" accept="image/*" aria-label="Изображение" onChange={event => chooseMedia(event, 'image')} />
              <span className="file-button">Выбрать файл</span><span className="file-name">{image?.name ?? 'Файл не выбран'}</span>
            </label>}
          </section>
          <section className="add-section">
            <h2>Видео</h2>
            <video className="add-preview" controls preload="metadata" playsInline onError={fallbackVideo}
              src={videoPreview || gasMediaUrl(draft?.video_url ?? '', defaultGasVideo)} />
            {!draft && <label className="file-field-custom">
              <input type="file" accept="video/*" aria-label="Видео" onChange={event => chooseMedia(event, 'video')} />
              <span className="file-button">Выбрать файл</span><span className="file-name">{video?.name ?? 'Файл не выбран'}</span>
            </label>}
          </section>
        </div>
        {draft ? <>
          <p className="field-label">{draft.name}</p>
          <label className="field-label" htmlFor="description">Краткое описание газа</label>
          <textarea id="description" name="description" className="add-input" required maxLength={1000} defaultValue={draft.description ?? ''} />
          <label className="field-label" htmlFor="molar_mass">Молярная масса, г/моль</label>
          <input id="molar_mass" name="molar_mass" className="add-input" type="number" min="0.001" step="0.001" required defaultValue={draft.molar_mass ?? ''} />
          <label className="field-label" htmlFor="density">Плотность, кг/м³</label>
          <input id="density" name="density" className="add-input" type="number" min="0.0001" step="0.0001" required defaultValue={draft.density ?? ''} />
          <section className="add-section">
            <h2>Дополнительные характеристики</h2>
            {attributes.map((entry, index) => <div className="gas-attribute-row" key={entry.key}>
              <input className="add-input" aria-label={`Название характеристики ${index + 1}`} placeholder="Название"
                maxLength={100} required value={entry.name} onChange={event => editAttribute(entry.key, 'name', event.target.value)} />
              <input className="add-input" aria-label={`Значение характеристики ${index + 1}`} placeholder="Значение"
                maxLength={255} required value={entry.value} onChange={event => editAttribute(entry.key, 'value', event.target.value)} />
              <button type="button" className="btn-filter" aria-label={`Удалить характеристику ${index + 1}`}
                onClick={() => setAttributes(current => current.filter(item => item.key !== entry.key))}>Убрать</button>
            </div>)}
            <button type="button" className="btn-filter" onClick={() => {
              const key = attributeKey.current++
              setAttributes(current => [...current, { key, name: '', value: '' }])
            }}>Добавить характеристику</button>
          </section>
          <button className="btn-filter" type="submit">Опубликовать</button>
        </> : <>
          <label className="field-label" htmlFor="gas-name">Название газа</label>
          <input id="gas-name" className="add-input" required maxLength={100} value={name} onChange={event => setName(event.target.value)} />
          <button className="btn-filter" type="submit">Далее</button>
        </>}
      </fieldset>
    </form>}
  </main>
}
