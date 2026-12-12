import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ErroAPI, pedido, textoDoErro } from '../api.js';
import { useDados } from '../hooks/useDados.js';
import { useTitulo } from '../hooks/useTitulo.js';
import { formatarEuros, nomeDoMes } from '../utils/formatarMoeda.js';

const MESES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// Propõe o mês que vem, que é o que se costuma lançar
function camposIniciais() {
  const proximo = new Date();
  proximo.setDate(1); // a 31 de janeiro, somar um mês dava 3 de março
  proximo.setMonth(proximo.getMonth() + 1);
  return { month: proximo.getMonth() + 1, year: proximo.getFullYear(), value: '' };
}

// Página só do administrador: POST /fees cria a quota de um mês em todas as frações
export default function LancarQuotas() {
  const titulo = useTitulo('Lançar quotas');
  const navegar = useNavigate();
  const { dados } = useDados('/apartments'); // só para o resumo: quantas frações há

  const [campos, setCampos] = useState(camposIniciais);
  const [erros, setErros] = useState({}); // erros 422 por campo
  const [erroGeral, setErroGeral] = useState(''); // mês repetido, 403, rede…
  const [aEnviar, setAEnviar] = useState(false);

  // Valores derivados: o resumo muda à medida que se escreve
  const fracoes = dados?.data.length ?? 0;
  const valor = Number(campos.value);

  function mudar(evento) {
    const { name, value } = evento.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
    setErros((atuais) => ({ ...atuais, [name]: undefined }));
    setErroGeral('');
  }

  async function submeter(evento) {
    evento.preventDefault();
    if (aEnviar) return;
    setErroGeral('');
    setAEnviar(true);
    try {
      const { created } = await pedido('/fees', { metodo: 'POST', corpo: campos });
      const mes = nomeDoMes(campos.year, campos.month);
      if (created === 0) {
        // A API não duplica: se o mês já existe em todas as frações, não cria nada
        setErroGeral('As quotas de ' + mes + ' já tinham sido lançadas. Nada foi alterado.');
        setAEnviar(false);
        return;
      }
      navegar('/fracoes', {
        state: {
          aviso:
            'Quotas de ' +
            mes +
            ' lançadas em ' +
            (created === 1 ? '1 fração.' : created + ' frações.'),
        },
      });
    } catch (erro) {
      if (erro instanceof ErroAPI && erro.status === 422) setErros(erro.dados.errors);
      else setErroGeral(textoDoErro(erro));
      setAEnviar(false);
    }
  }

  // Propriedades comuns aos campos: ligam cada um à sua mensagem de erro
  const ligar = (nome) => ({
    id: nome,
    name: nome,
    value: campos[nome],
    onChange: mudar,
    'aria-invalid': Boolean(erros[nome]),
    'aria-describedby': 'erro-' + nome,
  });

  return (
    <section className="pagina pagina--estreita" aria-labelledby="titulo-quotas">
      <p className="voltar">
        <Link to="/fracoes">Todas as frações</Link>
      </p>

      <header className="pagina__cabecalho">
        <h1 id="titulo-quotas" ref={titulo} tabIndex={-1}>
          Lançar quotas
        </h1>
        <p className="pagina__resumo">
          Cria a quota de um mês em todas as frações. As que já a tiverem ficam como estão.
        </p>
      </header>

      <form className="painel formulario" onSubmit={submeter} noValidate>
        <div className="campo">
          <label htmlFor="month">Mês</label>
          <select {...ligar('month')}>
            {MESES.map((mes) => (
              <option key={mes} value={mes}>
                {new Date(2026, mes - 1).toLocaleDateString('pt-PT', { month: 'long' })}
              </option>
            ))}
          </select>
          <p id="erro-month" className="campo__erro">
            {erros.month?.[0]}
          </p>
        </div>

        <div className="campo">
          <label htmlFor="year">Ano</label>
          <input type="number" inputMode="numeric" min="2024" {...ligar('year')} />
          <p id="erro-year" className="campo__erro">
            {erros.year?.[0]}
          </p>
        </div>

        <div className="campo">
          <label htmlFor="value">Valor por fração (€)</label>
          <input type="number" inputMode="decimal" min="0.01" step="0.01" {...ligar('value')} />
          <p id="erro-value" className="campo__erro">
            {erros.value?.[0]}
          </p>
        </div>

        {/* Conta feita antes de enviar: as quotas lançadas não se podem apagar na app */}
        {fracoes > 0 && valor > 0 && (
          <p className="estado">
            {fracoes} frações × {formatarEuros(valor)} = {formatarEuros(fracoes * valor)}. Depois de
            lançadas, as quotas não se podem apagar.
          </p>
        )}

        {erroGeral && (
          <p className="estado estado--erro" role="alert">
            {erroGeral}
          </p>
        )}

        <div className="formulario__acoes">
          <button type="submit" className="botao botao--principal" aria-disabled={aEnviar}>
            {aEnviar ? 'A lançar…' : 'Lançar quotas'}
          </button>
          <Link to="/fracoes" className="botao">
            Cancelar
          </Link>
        </div>
      </form>
    </section>
  );
}
