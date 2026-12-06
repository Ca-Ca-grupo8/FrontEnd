import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Gem,
  Package,
  Truck,
} from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button } from '../../components/ui/Button'
import { EditarJoiaModal } from '../../components/modals/EditarJoiaModal'
import { FotoAmpliada } from '../../components/ui/FotoAmpliada'
import { emitirToast } from '../../utils/toastBus'
import { joiaApi } from '../../service/joiaApi'
import './JoiaDetalhes.css'

const formatarMoeda = (valor) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor)

const statusConfig = {
  OK: { label: 'OK', variant: 'ok' },
  ALERTA: { label: 'ALERTA', variant: 'alert' },
  CRITICO: { label: 'EM FALTA', variant: 'critico' },
  INATIVO: { label: 'INATIVO', variant: 'inativo' },
}

const obterStatus = (status) => statusConfig[status] || { label: status || '-', variant: 'inativo' }

function InfoCard({ title, icon: Icon, rows, children }) {
  return (
    <section className="info-card" aria-label={title}>
      <header className="info-card-header">
        <span className="info-card-icon" aria-hidden="true">
          <Icon size={16} strokeWidth={1.75} />
        </span>
        <h2>{title}</h2>
      </header>
      {children || (
        <dl className="info-grid">
          {rows.map(({ label, value, status }) => (
            <div className="info-cell" key={label}>
              <dt className="info-label">{label}</dt>
              <dd className="info-value">
                {status ? <span className="status-badge">{value}</span> : value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

export function JoiaDetalhes() {
  const { id } = useParams()
  const [joia, setJoia] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(false)
  const [editando, setEditando] = useState(false)
  const [fotoAberta, setFotoAberta] = useState(false)
  const [versao, setVersao] = useState(0)

  useEffect(() => {
    let ignore = false

    async function carregarJoia() {
      try {
        const dados = await joiaApi.buscarPorId(id)
        if (!ignore) setJoia(dados)
      } catch {
        if (!ignore) setErro(true)
      } finally {
        if (!ignore) setCarregando(false)
      }
    }

    carregarJoia()
    return () => { ignore = true }
  }, [id, versao])

  const aoSalvar = () => {
    emitirToast({ message: 'Dados atualizados com sucesso!', type: 'success' })
    setVersao((v) => v + 1)
  }

  if (carregando) {
    return (
      <div className="jewelry-page">
        <PageHeader titulo="Especificações da joia" />
        <div className="jewelry-state">Carregando dados da joia…</div>
      </div>
    )
  }

  if (erro || !joia) {
    return (
      <div className="jewelry-page">
        <PageHeader titulo="Especificações da joia" />
        <div className="jewelry-state">Não foi possível carregar os dados da joia.</div>
      </div>
    )
  }

  const fornecedores = joia.fornecedores || []
  const { label: statusLabel, variant } = obterStatus(joia.status)
  const statusClass = `status-badge--${variant}`

  const infoCards = [
    {
      title: 'Especificações',
      icon: Gem,
      rows: [
        { label: 'Banho', value: joia.banho?.nome || '-' },
        { label: 'Material', value: joia.material?.nome || '-' },
        { label: 'Qt. mínima', value: String(joia.quantidadeMinima ?? '-') },
        { label: 'Preço unitário', value: formatarMoeda(joia.preco) },
      ],
    },
    {
      title: 'Fornecedor',
      icon: Truck,
      children: (
        fornecedores.length ? (
          <ul className="fornecedor-list">
            {fornecedores.map((f) => (
              <li className="fornecedor-item" key={f.idFornecedor}>
                <a className="fornecedor-link" href={`/fornecedor/${f.idFornecedor}`}>
                  <span className="fornecedor-nome">{f.nome}</span>
                  <span className="fornecedor-instagram">{f.instagram}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="info-value fornecedor-empty">-</p>
        )
      ),
    },
    
  ]

  return (
    <div className="jewelry-page">
      <PageHeader titulo="Especificações da joia">
        <Button type="button" colorido={false} onClick={() => setEditando(true)}>
          Editar
        </Button>
      </PageHeader>

      <EditarJoiaModal
        isOpen={editando}
        onClose={() => setEditando(false)}
        joia={joia}
        onAtualizar={aoSalvar}
      />

      <FotoAmpliada
        aberto={fotoAberta}
        url={joia.arquivo?.url}
        alt={joia.nome}
        onFechar={() => setFotoAberta(false)}
      />

      <div className="jewelry-content">
        <section className="jewelry-hero" aria-label="Visão geral da joia">
          <div
            className="jewelry-image"
            tabIndex={0}
            role={joia.arquivo?.url ? 'button' : 'img'}
            aria-label={joia.arquivo?.url ? 'Ampliar foto da joia' : 'Foto da joia'}
            onClick={joia.arquivo?.url ? () => setFotoAberta(true) : undefined}
            onKeyDown={joia.arquivo?.url ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                setFotoAberta(true)
              }
            } : undefined}
          >
            {joia.arquivo?.url ? (
              <img src={joia.arquivo.url} alt={joia.nome} className="jewelry-photo" />
            ) : (
              <div className="jewelry-image-empty">
                <Package size={34} strokeWidth={1.25} />
                <span>Adicionar foto</span>
              </div>
            )}
          </div>

          <div className="jewelry-summary">
            <span className="eyebrow-tag">{joia.categoria?.nome || 'Joia'}</span>
            <h1>{joia.nome}</h1>

            <div className="summary-stats">
              <div className="stat">
                <span className="stat-label">Em estoque</span>
                <span className="stat-number">{joia.quantidade ?? '-'}</span>
              </div>
              <div className="stat-divider" aria-hidden="true" />
              <div className="stat">
                <span className="stat-label">Situação</span>
                <span className={`status-badge ${statusClass}`}>{statusLabel}</span>
              </div>
              <div className="stat-divider" aria-hidden="true" />
              <div className="price-block">
                <span className="stat-label">Preço de venda</span>
                <span className="price-value">{formatarMoeda(joia.preco)}</span>
              </div>
            </div>
          </div>
        </section>

        <div className="info-cards">
          {infoCards.map((card) => (
            <InfoCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </div>
  )
}
