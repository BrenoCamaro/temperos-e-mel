/* Modal "Outras categorias", usado pela principal.html.
   Na página: um botão com [data-abrir-categorias] e o <dialog id="modal-categorias">. */
(() => {
  const modal = document.getElementById('modal-categorias');
  if (!modal) return;

  document.querySelectorAll('[data-abrir-categorias]').forEach((botao) => {
    botao.addEventListener('click', () => modal.showModal());
  });

  modal.querySelector('[data-fechar-categorias]').addEventListener('click', () => modal.close());

  // Clicar no fundo desfocado também fecha
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
})();
