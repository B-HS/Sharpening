'use client'

import type { ComponentProps, FC } from 'react'
import { AspectRatio as RadixAspectRatio } from 'radix-ui'

export type AspectRatioProps = ComponentProps<typeof RadixAspectRatio.Root>

export const AspectRatio: FC<AspectRatioProps> = (props) => <RadixAspectRatio.Root data-slot='aspect-ratio' {...props} />
