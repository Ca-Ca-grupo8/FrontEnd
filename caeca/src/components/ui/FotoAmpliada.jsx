import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import styles from './FotoAmpliada.module.css'

/**
 * Mostra uma foto em tamanho grande sobre a página.
 * Fecha com Esc, com o botão "×" ou clicando fora da imagem. Enquanto aberta, trava a rolagem
 * da página e, ao fechar, devolve o foco ao elemento que abriu.
 */
export function FotoAmpliada({ aberto, url, alt = '', onFechar }) {
  const botaoFecharRef = useRef(null)

  useEffect(() => {
    if (!aberto) return undefined

    const elementoAnterior = document.activeElement
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    botaoFecharRef.current?.focus()

    const aoPressionarTecla = (event) => {
      if (event.key === 'Escape') onFechar?.()
    }
    document.addEventListener('keydown', aoPressionarTecla)

    return () => {
      document.removeEventListener('keydown', aoPressionarTecla)
      document.body.style.overflow = overflowAnterior
      if (elementoAnterior instanceof HTMLElement) elementoAnterior.focus()
    }
  }, [aberto, onFechar])

  if (!aberto || !url) return null

  return (
    <div
      className={styles.fundo}
      role="dialog"
      aria-modal="true"
      aria-label={alt ? `Foto ampliada: ${alt}` : 'Foto ampliada'}
      onClick={onFechar}
    >
      <button
        ref={botaoFecharRef}
        type="button"
        className={styles.fechar}
        onClick={onFechar}
        aria-label="Fechar foto ampliada"
      >
        <X size={22} aria-hidden="true" />
      </button>
      <img className={styles.imagem} src={url} alt={alt} />
    </div>
  )
}
