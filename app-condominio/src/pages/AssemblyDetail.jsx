import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAssembly } from '../api'
import StatusBadge from '../components/StatusBadge'
import StatusMessage from '../components/StatusMessage'
import { formatDate } from '../utils/formatDate'

function AssemblyDetail() {
  const { id } = useParams() // o ":id" do URL /assembleias/:id
  const [assembly, setAssembly] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    getAssembly(id, controller.signal)
      .then((response) => setAssembly(response.data))
      .catch((err) => {
        if (err.name === 'AbortError') return // pedido cancelado por nós
        setError(err.status === 404 ? 'Esta assembleia não existe.' : err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    // Se o id mudar ou a página fechar, o pedido antigo é cancelado
    // (evita condições de corrida: a resposta antiga nunca chega ao estado)
    return () => controller.abort()
  }, [id]) // volta a correr se o id do URL mudar

  return (
    <section aria-labelledby="detalhe-titulo">
      <p><Link to="/assembleias">← Voltar às assembleias</Link></p>

      {isLoading && <StatusMessage type="loading" message="A carregar assembleia…" />}
      {!isLoading && error && <StatusMessage type="error" message={error} />}

      {!isLoading && assembly && (
        <article>
          <h1 id="detalhe-titulo">{assembly.title}</h1>
          <p className="card-meta">
            <time dateTime={assembly.date}>{formatDate(assembly.date)}</time>
            <StatusBadge status={assembly.status} />
          </p>

          <h2>Ordem de trabalhos</h2>
          <p>{assembly.description}</p>

          <p>Votos registados: <strong>{assembly.votes_count}</strong></p>
          {/* Próximo passo: formulário de votação (POST /assemblies/{id}/votes) */}
        </article>
      )}
    </section>
  )
}

export default AssemblyDetail
