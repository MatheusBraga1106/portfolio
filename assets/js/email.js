// O e-mail não fica escrito no HTML (robôs de spam leem o HTML): é montado aqui, a partir de
// data-u e data-d do elemento #mail, e vai para o texto e para o link "Escrever e-mail".

/** Preenche #mail e #mailLink. Devolve o endereço (ou '' se a página não tem e-mail). */
export function preencherEmail() {
  const el = document.getElementById('mail');
  if (!el || !el.dataset.u || !el.dataset.d) return '';
  const endereco = el.dataset.u + '@' + el.dataset.d;
  el.textContent = endereco;
  const link = document.getElementById('mailLink');
  if (link) link.href = 'mailto:' + endereco;
  return endereco;
}
