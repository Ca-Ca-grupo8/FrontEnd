import style from '../../styles/Button.module.css';

/**
 * `loading` mostra um spinner antes do texto, desabilita o botão (evita clique duplo)
 * e marca aria-busy para leitores de tela. Use nos botões que esperam resposta da API.
 */
export function Button({ children, type = "button", colorido = true, disabled = false, loading = false, className = "", ...props}){
    return (
        <button className={`${style['button-container']} ${colorido ? style['colorido'] : style['transparente']} ${loading ? style['carregando'] : ''} ${className}`}
         type={type}
         disabled={disabled || loading}
         aria-busy={loading || undefined}
         {...props}>
            {loading && <span className={style['spinner']} aria-hidden="true" />}
            {children}
        </button>
    )
}
