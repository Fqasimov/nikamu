import { SIZES } from './sizes'

export type PhotoName = keyof typeof SIZES
export type Photo = { name: PhotoName; width: number; height: number; widths: readonly number[] }

export const photo = (name: PhotoName): Photo => ({ name, ...SIZES[name] })
export const src = (p: Photo, w?: number) => `looks/${p.name}-${w ?? p.widths[0]}.webp`
export const largest = (p: Photo) => src(p, p.widths[p.widths.length - 1])
export const srcSet = (p: Photo) => p.widths.map((w) => `${src(p, w)} ${w}w`).join(', ')
