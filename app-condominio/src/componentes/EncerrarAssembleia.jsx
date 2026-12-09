import { useRef, useState } from 'react';
import { pedido, textoDoErro } from '../api.js';

// Só para o administrador: POST /assemblies/{id}/close
// Encerrar não se pode desfazer, por isso pede confirmação numa janela <dialog>.
// Com showModal(), o browser trata da acessibilidade: o foco fica dentro da janela,
// a tecla Esc fecha-a e o resto da página fica inativo.
export default function EncerrarAssembleia({ assembleiaId, titulo, aoEncerrar }) {
  const janela = useRef(null);
  const botaoCancelar = useRef(null);
  const [erro, setErro] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  function abrir() {
    setErro('');
    janela.current.showModal();
    // O foco vai para "Cancelar", a opção que não estraga nada. (O autoFocus do React
    // não serve aqui: só atua quando o botão é criado, e a janela já existia, fechada.)
    botaoCancelar.current.focus();
  }

  function fechar() {
    janela.current.close();
  }

  async function confirmar() {
    if (aEnviar) return;
    setAEnviar(true);
    try {
      await pedido('/assemblies/' + assembleiaId + '/close', { metodo: 'POST' });
      fechar();
      aoEncerrar('Assembleia encerrada. A votação terminou.');
    } catch (e) {
      // 400: já encerrada ou sem quórum (outra pessoa pode ter mudado algo entretanto)
      setErro(textoDoErro(e));
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="encerrar">
      <button type="button" className="botao" onClick={abrir}>
        Encerrar assembleia
      </button>

      <dialog ref={janela} className="janela" aria-labelledby="titulo-janela">
        <h2 id="titulo-janela">Encerrar a assembleia?</h2>
        <p>
          A votação de <strong>{titulo}</strong> termina e já não se podem registar votos. Não é
          possível voltar a abrir.
        </p>

        {erro && (
          <p className="estado estado--erro" role="alert">
            {erro}
          </p>
        )}

        <div className="formulario__acoes">
          <button
            type="button"
            className="botao botao--principal"
            onClick={confirmar}
            aria-disabled={aEnviar}
          >
            {aEnviar ? 'A encerrar…' : 'Encerrar'}
          </button>
          <button type="button" className="botao" onClick={fechar} ref={botaoCancelar}>
            Cancelar
          </button>
        </div>
      </dialog>
    </div>
  );
}
