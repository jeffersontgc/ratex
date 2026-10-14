"use client"

import React from 'react'

export interface ScannerGalleryButtonProps {
  onFileSelected: (file: File) => void
  className?: string
  children: React.ReactNode
}

/**
 * Botón para subir una foto: un <label> que envuelve un input de archivo accesible por teclado.
 */
const ScannerGalleryButton = ({ onFileSelected, className = '', children }: ScannerGalleryButtonProps): React.JSX.Element => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0]
    if (file) onFileSelected(file)
    // Permite volver a elegir la misma foto
    event.target.value = ''
  }

  return (
    <label className={`cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime ${className}`}>
      <input type="file" accept="image/*" onChange={handleChange} className="sr-only" />
      {children}
    </label>
  )
}

export default ScannerGalleryButton
