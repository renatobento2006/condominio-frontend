import { useEffect, useRef, useState } from 'react';
import { ErroAPI, pedido, textoDoErro } from '../api.js';
import { formatarEuros, nomeDoMes } from '../utils/formatarMoeda.js';

// Janela <dialog> com o formulário de pagamento: POST /fees/{id}/pay
//   quota   → a quota escolhida na tabela (o pai só desenha este componente quando há uma)
//   aoFechar → chamada quando a janela fecha (Cancelar, Esc ou depois de pagar)
//   aoPagar  → chamada depois de um pagamento aceite, com a mensagem de sucesso
// É uma simulação: regista o valor na API, não há dinheiro verdadeiro envolvido.
export default function PagarQuota({ quota, aoFechar, aoPagar }) {
  const janela = useRef(null);
  const campoValor = useRef(null);
  // Por omissão, propõe-se pagar tudo o que falta (o utilizador pode pagar só uma parte)
  const [valor, setValor] = useState(quota.debt);
  const [erroCampo, setErroCampo] = useState(''); // 422: valor em falta, abaixo de 0,01 ou acima do que falta
  const [erroGeral, setErroGeral] = useState(''); // 400 (já paga), 403, sem rede
  const [aEnviar, setAEnviar] = useState(false);

  const mes = nomeDoMes(quota.year, quota.month);

  // A janela abre quando o componente aparece. É um efeito legítimo: showModal() é uma
  // função do DOM (não há atributo do React para abrir em modo modal).
  // O "if" é por causa do StrictMode, que em desenvolvimento corre os efeitos duas vezes.
  useEffect(() => {
    if (!janela.current.open) janela.current.showModal();
    campoValor.current.select(); // foco no valor, já selecionado para se poder escrever por cima
  }, []);

  function fechar() {
    janela.current.close(); // dispara o evento "close", que chama aoFechar
  }

  async function submeter(evento) {
    evento.preventDefault();
    if (aEnviar) return;
    setErroCampo('');
    setErroGeral('');
    setAEnviar(true);

    try {
      const resposta = await pedido('/fees/' + quota.id + '/pay', {
        metodo: 'POST',
        corpo: { amount_paid: valor },
      });
      const paga = resposta.fee;
      fechar();
      aoPagar(
        paga.status === 'paid'
          ? 'A quota de ' + mes + ' está paga.'
          : 'Pagamento de ' +
              formatarEuros(paga.amount_paid - quota.amount_paid) +
              ' registado. Faltam ' +
              formatarEuros(paga.debt) +
              ' na quota de ' +
              mes +
              '.',
      );
    } catch (erro) {
      if (erro instanceof ErroAPI && erro.status === 422) {
        setErroCampo(erro.dados.errors.amount_paid?.[0] ?? erro.message);
        campoValor.current.focus();
      } else {
        setErroGeral(textoDoErro(erro));
      }
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <dialog ref={janela} className="janela" aria-labelledby="titulo-pagar" onClose={aoFechar}>
      <form className="formulario" onSubmit={submeter} noValidate>
        <h2 id="titulo-pagar">Pagar a quota de {mes}</h2>
        <p className="campo__ajuda">
          Valor da quota: {formatarEuros(quota.value)}. Em falta: {formatarEuros(quota.debt)}.
        </p>

        <div className="campo">
          <label htmlFor="amount_paid">Valor a pagar (€)</label>
          <input
            ref={campoValor}
            id="amount_paid"
            name="amount_paid"
            type="number"
            inputMode="decimal"
            min="0.01"
            max={quota.debt}
            step="0.01"
            value={valor}
            onChange={(evento) => {
              setValor(evento.target.value);
              setErroCampo('');
            }}
            aria-invalid={Boolean(erroCampo)}
            aria-describedby="ajuda-amount_paid erro-amount_paid"
          />
          <p id="ajuda-amount_paid" className="campo__ajuda">
            Pode pagar só uma parte e o resto mais tarde.
          </p>
          <p id="erro-amount_paid" className="campo__erro">
            {erroCampo}
          </p>
        </div>

        {erroGeral && (
          <p className="estado estado--erro" role="alert">
            {erroGeral}
          </p>
        )}

        <div className="formulario__acoes">
          <button type="submit" className="botao botao--principal" aria-disabled={aEnviar}>
            {aEnviar ? 'A registar…' : 'Registar pagamento'}
          </button>
          <button type="button" className="botao" onClick={fechar}>
            Cancelar
          </button>
        </div>
      </form>
    </dialog>
  );
}
