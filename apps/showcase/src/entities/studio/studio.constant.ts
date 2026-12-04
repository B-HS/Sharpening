import type { HeroFeatureItem, StudioAdjustments } from '@entities/studio/studio.type'

export const DEFAULT_STUDIO_ADJUSTMENTS: StudioAdjustments = {
    exposure: 12,
    contrast: 18,
    sharpness: 35,
    quality: 92,
    rotation: 0,
}

export const STUDIO_HERO_FEATURES: readonly HeroFeatureItem[] = [
    {
        index: '01',
        title: '4점 코너 원근 보정 & 3배 확대 루페',
        description: '사각 링 핸들과 실시간 픽셀 샘플링으로 원고 모서리를 가리지 않고 정밀 정렬합니다.',
    },
    {
        index: '02',
        title: '다중 탭 비파괴 톤 파이프라인',
        description: '노출·대비·선명도와 회전·출력 포맷을 원본 손실 없이 미리보기와 저장본에만 반영합니다.',
    },
    {
        index: '03',
        title: '100% 로컬 캔버스 처리',
        description: 'HEIC·TIFF·PNG·JPG 원본이 외부 서버로 전송되지 않고 브라우저 안에서 즉시 변환됩니다.',
    },
] as const
