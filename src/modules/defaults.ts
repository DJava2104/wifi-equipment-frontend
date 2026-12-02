import type { SyntheticEvent } from 'react'

// BASE_URL учитывает адрес приложения на GitHub Pages (/wifi-equipment-frontend/)
export const DEFAULT_IMAGE = `${import.meta.env.BASE_URL}DefaultImage.svg`
export const DEFAULT_VIDEO = `${import.meta.env.BASE_URL}DefaultVideo.mp4`

export const onImageError = (event: SyntheticEvent<HTMLImageElement>) => {
  const img = event.currentTarget
  if (!img.src.endsWith(DEFAULT_IMAGE)) img.src = DEFAULT_IMAGE
}

export const onVideoError = (event: SyntheticEvent<HTMLVideoElement>) => {
  const video = event.currentTarget
  if (!video.src.endsWith(DEFAULT_VIDEO)) video.src = DEFAULT_VIDEO
}
