/* Modal do perfil, compartilhado pelas telas que têm o botão do usuário.
   Na página: um botão com [data-abrir-perfil] e o <dialog id="modal-perfil"> com o mesmo HTML da principal.html. */
(() => {
  const modal = document.getElementById('modal-perfil');
  if (!modal) return;

  document.querySelectorAll('[data-abrir-perfil]').forEach((botao) => {
    botao.addEventListener('click', () => modal.showModal());
  });

  modal.querySelector('[data-fechar-perfil]').addEventListener('click', () => modal.close());

  // Clicar no fundo desfocado também fecha
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.close();
  });
})();
