import React from 'react'
import { FLAG_ICONS_BASE_URL } from '../utils/constants'

export interface FlagIconProps {
  countryCode: string
  alt?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE_CLASSES: Record<string, string> = {
  sm: 'h-4 w-5',
  md: 'h-5 w-7',
  lg: 'h-6 w-8',
}

const DIMENSIONS: Record<string, { width: number; height: number }> = {
  sm: { width: 20, height: 16 },
  md: { width: 28, height: 20 },
  lg: { width: 32, height: 24 },
}

const FlagIcon = ({
  countryCode,
  alt = '',
  size = 'md',
  className = '',
}: FlagIconProps): React.JSX.Element => {
  const src = `${FLAG_ICONS_BASE_URL}/${countryCode.toLowerCase()}.svg`
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES['md']
  const dims = DIMENSIONS[size] ?? DIMENSIONS['md']!

  return (
    <img
      src={src}
      alt={alt ? `Bandera de ${alt}` : `Bandera de ${countryCode.toUpperCase()}`}
      width={dims.width}
      height={dims.height}
      className={`inline-block rounded-[3px] object-cover ${sizeClass} ${className}`}
      loading="lazy"
      draggable={false}
    />
  )
}

export default FlagIcon
