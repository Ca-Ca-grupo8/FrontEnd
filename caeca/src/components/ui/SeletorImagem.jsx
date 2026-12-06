import { useEffect, useId, useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import styles from './SeletorImagem.module.css'

const TAMANHO_MAXIMO_MB = 10 // mesmo limite do backend (spring.servlet.multipart.max-file-size)

function formatarTamanho(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

/**
 * Seletor de imagem com previa.
 * - `value`: File escolhido (ou null). `onChange(file | null)` é chamado ao escolher, trocar ou remover.
 * - Valida tipo (somente imagens) e tamanho antes de aceitar o arquivo.
 */
export function SeletorImagem({ label = 'Escolha uma imagem', value, onChange, tamanhoMaximoMb = TAMANHO_MAXIMO_MB }) {
  const idCampo = useId()
  const inputRef = useRef(null)
  const [erro, setErro] = useState('')
  const [arrastando, setArrastando] = useState(false)
  const [previa, setPrevia] = useState({ arquivo: null, url: '' })

  // Gera a previa por FileReader: não precisa revogar URL e funciona no StrictMode
  useEffect(() => {
    if (!value) return undefined
    const leitor = new FileReader()
    leitor.onload = () => setPrevia({ arquivo: value, url: String(leitor.result) })
    leitor.readAsDataURL(value)
    return () => { leitor.onload = null }
  }, [value])

  // Quando o formulário zera o valor, limpa também o input nativo (senão não dispara change ao escolher o mesmo arquivo)
  useEffect(() => {
    if (!value && inputRef.current) inputRef.current.value = ''
  }, [value])

  const urlPrevia = value && previa.arquivo === value ? previa.url : ''

  const aceitar = (arquivo) => {
    if (!arquivo) return
    if (!arquivo.type.startsWith('image/')) {
      setErro('Escolha um arquivo de imagem (JPG, PNG, WebP…).')
      return
    }
    if (arquivo.size > tamanhoMaximoMb * 1024 * 1024) {
      setErro(`A imagem tem ${formatarTamanho(arquivo.size)}; o limite é ${tamanhoMaximoMb} MB.`)
      return
    }
    setErro('')
    onChange?.(arquivo)
  }

  const remover = () => {
    setErro('')
    if (inputRef.current) inputRef.current.value = ''
    onChange?.(null)
  }

  const aoEscolher = (event) => {
    aceitar(event.target.files?.[0])
    event.target.value = '' // permite escolher o mesmo arquivo de novo depois de remover
  }

  const aoSoltar = (event) => {
    event.preventDefault()
    setArrastando(false)
    aceitar(event.dataTransfer.files?.[0])
  }

  return (
    <div className={styles.container}>
      <input
        ref={inputRef}
        id={idCampo}
        className={styles.inputOculto}
        type="file"
        accept="image/*"
        onChange={aoEscolher}
      />

      {value ? (
        <div className={styles.escolhida} role="group" aria-label="Imagem escolhida">
          {urlPrevia ? (
            <img className={styles.miniatura} src={urlPrevia} alt={`Prévia de ${value.name}`} />
          ) : (
            <div className={styles.miniatura} aria-hidden="true" />
          )}

          <div className={styles.detalhes}>
            <span className={styles.nome} title={value.name}>{value.name}</span>
            <span className={styles.tamanho}>{formatarTamanho(value.size)}</span>
          </div>

          <div className={styles.acoes}>
            <label htmlFor={idCampo} className={styles.botaoSecundario}>Trocar</label>
            <button type="button" className={styles.botaoRemover} onClick={remover}>
              <Trash2 size={15} aria-hidden="true" /> Remover
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={idCampo}
          className={`${styles.area} ${arrastando ? styles.areaAtiva : ''}`}
          onDragOver={(event) => { event.preventDefault(); setArrastando(true) }}
          onDragLeave={() => setArrastando(false)}
          onDrop={aoSoltar}
        >
          <ImagePlus size={26} aria-hidden="true" />
          <span>{label}</span>
          <small>ou arraste e solte aqui · até {tamanhoMaximoMb} MB</small>
        </label>
      )}

      {erro && <p className={styles.erro} role="alert">{erro}</p>}
    </div>
  )
}
