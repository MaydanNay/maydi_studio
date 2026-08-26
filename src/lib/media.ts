const VIDEO_EXT = /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i

/** Detect video by data-URL mime or file extension */
export function isVideoSrc(src: string | undefined | null): boolean {
  if (!src) return false
  if (src.startsWith('data:video/')) return true
  // Strip query/hash for extension check; ignore blob without hint
  const clean = src.split('#')[0].split('?')[0]
  return VIDEO_EXT.test(clean)
}

export function mediaLabel(src: string, index?: number): string {
  if (src.startsWith('data:video/')) return index != null ? `видео ${index + 1}` : 'видео'
  if (src.startsWith('data:image/')) return index != null ? `фото ${index + 1}` : 'фото'
  if (src.startsWith('data:')) return index != null ? `файл ${index + 1}` : 'файл'
  return src
}
