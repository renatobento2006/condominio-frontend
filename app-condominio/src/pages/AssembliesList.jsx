import { useEffect, useState } from 'react'
import { getAssemblies } from '../api'
import AssemblyCard from '../components/AssemblyCard'
import StatusMessage from '../components/StatusMessage'

function AssembliesList() {
  const [assemblies, setAssemblies] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // useEffect com [] corre uma vez, quando a página aparece
  useEffect(() => {
    // AbortController cancela o pedido se o utilizador sair da página antes da
    // resposta chegar (e no StrictMode o React corre o efeito duas vezes em dev).
    const controller = new AbortController()

    getAssemblies(controller.signal)
      .then((response) => setAssemblies(response.data))
      .catch((err) => {
        // AbortError = fomos nós que cancelámos; não é um erro para mostrar
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    // Função de limpeza: corre quando o componente desaparece
    return () => controller.abort()
  }, [])

  return (
    <section aria-labelledby="lista-titulo">
      <h1 id="lista-titulo">Assembleias</h1>

      {/* Os 3 estados pedidos no R5 + o caso normal */}
      {isLoading && <StatusMessage type="loading" message="A carregar assembleias…" />}

      {!isLoading && error && <StatusMessage type="error" message={error} />}

      {!isLoading && !error && assemblies.length === 0 && (
        <StatusMessage type="empty" message="Ainda não existem assembleias marcadas." />
      )}

      {!isLoading && !error && assemblies.length > 0 && (
        <ul className="card-list">
          {assemblies.map((assembly) => (
            // key ajuda o React a saber que item mudou entre renders
            <li key={assembly.id}>
              <AssemblyCard assembly={assembly} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default AssembliesList
