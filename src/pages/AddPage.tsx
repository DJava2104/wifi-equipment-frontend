import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Alert } from 'react-bootstrap'
import { Navigate, useNavigate } from 'react-router-dom'
import { DEFAULT_IMAGE, DEFAULT_VIDEO, onImageError, onVideoError } from '../modules/defaults'
import { toProxyUrl } from '../modules/media'
import { ROUTES } from '../Routes'
import { createRouterDraft, getRouterDraft, publishRouterDraft } from '../slices/draftSlice'
import { useAppDispatch, useAppSelector } from '../store'
import './AddPage.css'

// Добавление роутера — те же элементы, что на странице «Добавление» лаб. 4:
// шаг 1 — фото, видео и название («Далее» создаёт черновик);
// шаг 2 — просмотр фото и видео (без замены) и параметры устройства:
// частота, максимальная скорость, описание («Опубликовать»).
export const AddPage = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const isAuthenticated = useAppSelector((state) => state.user.isAuthenticated)
  const { draft, loading, error } = useAppSelector((state) => state.draft)

  const [title, setTitle] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [video, setVideo] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [videoPreview, setVideoPreview] = useState('')

  const [frequency, setFrequency] = useState('')
  const [maxSpeed, setMaxSpeed] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (isAuthenticated) dispatch(getRouterDraft())
  }, [dispatch, isAuthenticated])

  if (!isAuthenticated) return <Navigate to={ROUTES.LOGIN} replace />

  const pickFile = (kind: 'image' | 'video') => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    const url = file ? URL.createObjectURL(file) : ''
    if (kind === 'image') {
      setImage(file)
      setImagePreview(url)
    } else {
      setVideo(file)
      setVideoPreview(url)
    }
  }

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    if (!title || !image || !video) return
    dispatch(createRouterDraft({ title, image, video }))
  }

  const handlePublish = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft) return
    const result = await dispatch(
      publishRouterDraft({
        idRouters: draft.id_routers,
        data: {
          description,
          frequency: Number(frequency),
          max_speed: maxSpeed ? Number(maxSpeed) : null,
        },
      }),
    )
    if (publishRouterDraft.fulfilled.match(result)) navigate(`${ROUTES.FEED}/${result.payload.id_routers}`)
  }

  return (
    <>
      <header className="screen-header">
        <h1>Добавление</h1>
      </header>

      <main className="screen-scroll">
        {error && <Alert variant="danger">{error}</Alert>}

        {draft ? (
          <form key="publish" className="add-form" onSubmit={handlePublish}>
            {/* фото и видео черновика из MinIO: только просмотр, без выбора файла */}
            <div className="add-section">
              <div className="drop-zone drop-zone-view">
                <img src={toProxyUrl(draft.image_url) || DEFAULT_IMAGE} onError={onImageError} alt={draft.title} />
              </div>
              <div className="drop-zone drop-zone-view">
                <video
                  src={toProxyUrl(draft.video_url) || DEFAULT_VIDEO}
                  onError={onVideoError}
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              </div>
            </div>

            <p className="section-label">Параметры устройства</p>

            <label className="field">
              <span>Частота (ГГц)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder="5"
                required
              />
            </label>

            <label className="field">
              <span>Максимальная скорость (Мбит/с)</span>
              <input
                type="number"
                min="1"
                step="1"
                value={maxSpeed}
                onChange={(e) => setMaxSpeed(e.target.value)}
                placeholder="4800"
              />
            </label>

            <label className="field">
              <span>Описание</span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Краткое описание"
                required
              />
            </label>

            <button type="submit" className="btn" disabled={loading}>
              Опубликовать
            </button>
          </form>
        ) : (
          <form key="create" className="add-form" onSubmit={handleCreate}>
            <div className="add-section">
              <label className="drop-zone">
                <input id="image" type="file" accept="image/*" onChange={pickFile('image')} required />
                {imagePreview ? <img src={imagePreview} alt="Фотография" /> : <span>📷<br />Фотография</span>}
              </label>
              <label className="drop-zone">
                <input id="video" type="file" accept="video/*" onChange={pickFile('video')} required />
                {videoPreview ? (
                  <video src={videoPreview} autoPlay loop muted playsInline />
                ) : (
                  <span>🎥<br />Видео</span>
                )}
              </label>
            </div>

            <p className="section-label">Параметры устройства</p>

            <label className="field">
              <span>Название</span>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Название устройства"
                required
              />
            </label>

            <button type="submit" className="btn" disabled={loading}>
              Далее
            </button>
          </form>
        )}
      </main>
    </>
  )
}
