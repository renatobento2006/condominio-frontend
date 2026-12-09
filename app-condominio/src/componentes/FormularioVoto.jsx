import { useState } from 'react';
import { ErroAPI, pedido, textoDoErro } from '../api.js';

const VAZIO = { apartment_id: '', vote: '' };

const SENTIDOS = [
  { valor: 'favor', texto: 'A favor' },
  { valor: 'contra', texto: 'Contra' },
  { valor: 'abstencao', texto: 'Abstenção' },
];

// Formulário controlado: POST /assemblies/{id}/votes
//   fracoes  → frações em que este utilizador ainda pode votar
//   aoVotar  → chamada depois de um voto aceite, com a mensagem de sucesso
//              (o pai mostra-a e volta a pedir os resultados)
export default function FormularioVoto({ assembleiaId, fracoes, eAdmin, aoVotar }) {
  const [campos, setCampos] = useState(VAZIO);
  const [erros, setErros] = useState({}); // erros 422 por campo
  const [erroGeral, setErroGeral] = useState(''); // 400 (já votou, encerrada), 403, rede
  const [aEnviar, setAEnviar] = useState(false);

  // Com uma só fração não há nada a escolher: usa-se essa
  const unica = fracoes.length === 1 ? fracoes[0] : null;

  function mudar(evento) {
    const { name, value } = evento.target;
    setCampos((atuais) => ({ ...atuais, [name]: value }));
    setErros((atuais) => ({ ...atuais, [name]: undefined }));
  }

  async function submeter(evento) {
    evento.preventDefault();
    if (aEnviar) return; // já há um pedido a caminho: evita votos repetidos
    setErroGeral('');
    setAEnviar(true);

    const apartamento = unica ? unica.id : Number(campos.apartment_id) || null;
    try {
      await pedido('/assemblies/' + assembleiaId + '/votes', {
        metodo: 'POST',
        corpo: { apartment_id: apartamento, vote: campos.vote },
      });
      const fracao = fracoes.find((f) => f.id === apartamento);
      setCampos(VAZIO);
      aoVotar('Voto registado para a fração ' + fracao.door_number + '.');
    } catch (erro) {
      if (erro instanceof ErroAPI && erro.status === 422) setErros(erro.dados.errors);
      else setErroGeral(textoDoErro(erro));
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <form className="formulario voto" onSubmit={submeter} noValidate>
      <h3>{eAdmin ? 'Registar o voto de uma fração' : 'O seu voto'}</h3>

      {unica ? (
        <p className="voto__fracao">
          Fração <strong>{unica.door_number}</strong>
        </p>
      ) : (
        <div className="campo">
          <label htmlFor="apartment_id">Fração</label>
          <select
            id="apartment_id"
            name="apartment_id"
            value={campos.apartment_id}
            onChange={mudar}
            aria-invalid={Boolean(erros.apartment_id)}
            aria-describedby="erro-apartment_id"
          >
            <option value="">Escolha a fração</option>
            {fracoes.map((fracao) => (
              <option key={fracao.id} value={fracao.id}>
                {fracao.door_number}
              </option>
            ))}
          </select>
          <p id="erro-apartment_id" className="campo__erro">
            {erros.apartment_id?.[0]}
          </p>
        </div>
      )}

      {/* fieldset + legend: o leitor de ecrã lê a pergunta antes de cada opção (S02) */}
      <fieldset className="campo opcoes" aria-describedby="erro-vote">
        <legend>Sentido do voto</legend>
        {SENTIDOS.map(({ valor, texto }) => (
          <label key={valor} className="opcoes__opcao">
            <input
              type="radio"
              name="vote"
              value={valor}
              checked={campos.vote === valor}
              onChange={mudar}
            />
            {texto}
          </label>
        ))}
        <p id="erro-vote" className="campo__erro">
          {erros.vote?.[0]}
        </p>
      </fieldset>

      {erroGeral && (
        <p className="estado estado--erro" role="alert">
          {erroGeral}
        </p>
      )}
      {/* aria-disabled em vez de disabled: um botão desativado perde o foco e quem usa
          teclado voltava ao início da página depois de votar */}
      <button type="submit" className="botao botao--principal" aria-disabled={aEnviar}>
        {aEnviar ? 'A registar…' : 'Registar voto'}
      </button>
    </form>
  );
}
