import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import styles from './NotFound.module.css'

export function NotFound() {
  const navigate = useNavigate()

  return (
    <section className={styles.container} aria-labelledby="nao-encontrada-titulo">
      <span className={styles.codigo} aria-hidden="true">404</span>
      <h1 id="nao-encontrada-titulo" className={styles.titulo}>Página não encontrada</h1>
      <p className={styles.texto}>
        O endereço que você tentou acessar não existe ou foi movido.
        Confira o link ou volte para uma página do sistema.
      </p>

      <div className={styles.acoes}>
        <Button onClick={() => navigate('/')}>Ir para a Home</Button>
        <Button colorido={false} onClick={() => navigate(-1)}>Voltar</Button>
      </div>
    </section>
  )
}
