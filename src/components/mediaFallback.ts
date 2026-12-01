import type { SyntheticEvent } from 'react'

export const gasPlaceholder = `${import.meta.env.BASE_URL}placeholder.svg`
export const defaultGasImage = `${import.meta.env.BASE_URL}default.png`
export const defaultGasVideo = `${import.meta.env.BASE_URL}default.mp4`

export function fallbackImage(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget
  if (image.getAttribute('src') !== defaultGasImage) image.src = defaultGasImage
}

export function fallbackVideo(event: SyntheticEvent<HTMLVideoElement>) {
  const video = event.currentTarget
  if (video.getAttribute('src') !== defaultGasVideo) {
    video.src = defaultGasVideo
    video.load()
  }
}
