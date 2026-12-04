export type ScanColorMode = 'color' | 'grayscale' | 'binary'
export type ExportImageFormat = 'png' | 'jpeg' | 'webp'

export type StudioAdjustments = {
    exposure: number
    contrast: number
    sharpness: number
    quality: number
    rotation: 0 | 90 | 180 | 270
}

export type HeroFeatureItem = {
    index: string
    title: string
    description: string
}
