// CondoGest: JavaScript da landing page (R3), sem frameworks.
// O script tem defer, por isso o HTML já está todo lido quando ele corre (S06).

/* ---------- 1. Prédio interativo: acender janelas até haver quórum ---------- */

const predio = document.querySelector('.predio');
const textoVotos = document.querySelector('.predio__votos');
const textoQuorum = document.querySelector('.predio__quorum');

// Conta as janelas acesas e escreve o resultado na placa
function atualizarPlaca() {
  const total = predio.querySelectorAll('.janela').length;
  const votos = predio.querySelectorAll('.janela[aria-pressed="true"]').length;
  const quorum = Math.floor(total / 2) + 1; // metade das frações mais uma, como na app
  const faltam = quorum - votos;

  textoVotos.textContent = `${votos} de ${total} votaram`;

  if (faltam <= 0) textoQuorum.textContent = 'Há quórum: a votação é válida';
  else if (faltam === 1) textoQuorum.textContent = 'Falta 1 para o quórum';
  else textoQuorum.textContent = `Faltam ${faltam} para o quórum`;
}

// Delegação de eventos (S06): um só listener no prédio, em vez de um por janela
predio.addEventListener('click', (evento) => {
  const janela = evento.target.closest('.janela');
  if (!janela) return; // clique na parede, na placa ou na porta

  const acesa = janela.getAttribute('aria-pressed') === 'true';
  // O estado fica no atributo; o CSS trata do estore e da luz
  janela.setAttribute('aria-pressed', String(!acesa));
  atualizarPlaca();
});

/* ---------- 2. Formulário de contacto: validação com mensagens em português ---------- */

const formulario = document.querySelector('.formulario');
const sucesso = document.querySelector('.formulario__sucesso');
const campos = formulario.querySelectorAll('input, textarea');

// Desliga os balões do browser. Está aqui, e não no HTML, para que sem JavaScript
// a validação do browser continue a funcionar.
formulario.noValidate = true;

// Devolve a mensagem de erro do campo, ou '' se estiver bem.
// Usa as regras que já estão no HTML (type e minlength), para não as repetir aqui.
function mensagemDeErro(campo) {
  const valor = campo.value.trim(); // trim: só espaços conta como vazio
  if (valor === '') return 'Preencha este campo.';
  if (campo.validity.typeMismatch) return 'Escreva um email válido, por exemplo ana@exemplo.pt.';
  // minLength é -1 nos campos que não têm minlength: a condição nunca é verdadeira
  if (valor.length < campo.minLength) return `Escreva pelo menos ${campo.minLength} caracteres.`;
  return '';
}

// Mostra (ou apaga) o erro junto ao campo. Devolve true se o campo estiver bem.
function validar(campo) {
  const mensagem = mensagemDeErro(campo);
  // textContent e nunca innerHTML: o que a pessoa escreve é sempre tratado como texto (S06)
  document.querySelector('#erro-' + campo.name).textContent = mensagem;
  campo.setAttribute('aria-invalid', String(mensagem !== ''));
  return mensagem === '';
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault(); // não recarrega a página
  sucesso.textContent = '';

  // filter passa por todos os campos, para os erros aparecerem todos de uma vez
  const invalidos = [...campos].filter((campo) => !validar(campo));
  if (invalidos.length > 0) {
    invalidos[0].focus(); // leva a pessoa ao primeiro erro
    return;
  }

  const nome = formulario.elements.nome.value.trim();
  formulario.reset();
  sucesso.textContent = `Obrigado, ${nome}. Está tudo bem preenchido. Como este é um projeto académico, a mensagem não foi enviada.`;
});

// Depois de um erro, a mensagem atualiza-se à medida que a pessoa escreve
formulario.addEventListener('input', (evento) => {
  if (evento.target.getAttribute('aria-invalid') === 'true') validar(evento.target);
});
