// Componente reutilizável: os estados de uma página com dados da API (R5).
//   tipo="a-carregar" → role="status": o leitor de ecrã anuncia sem interromper
//   tipo="vazio"      → texto simples
//   tipo="erro"       → role="alert": anunciado de imediato, com "Tentar novamente"
export default function MensagemEstado({ tipo, texto, aoTentarNovamente }) {
  if (tipo === 'erro') {
    return (
      <div className="estado estado--erro" role="alert">
        <p>{texto}</p>
        {aoTentarNovamente && (
          <button type="button" className="botao" onClick={aoTentarNovamente}>
            Tentar novamente
          </button>
        )}
      </div>
    );
  }

  return (
    <p className={'estado estado--' + tipo} role={tipo === 'a-carregar' ? 'status' : undefined}>
      {texto}
    </p>
  );
}
