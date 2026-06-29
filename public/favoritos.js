async function initFavoritos() {
  const area = document.getElementById("listaLooks");
  if (!area) return;

  const usuario = getUsuarioCorrente();

  if (!usuario) {
    area.innerHTML =
      '<p class="text-center text-muted">Você precisa estar logado para ver seus favoritos. ' +
      '<a href="./modulos/login/index.html">Entrar</a></p>';
    return;
  }

  const todosLooks = await fetchItems();
  const idsFavoritos = getFavoritos(usuario.id);

  const looksFavoritos = todosLooks.filter(function (look) {
    return idsFavoritos.indexOf(look.id) !== -1;
  });

  if (looksFavoritos.length === 0) {
    area.innerHTML =
      '<p class="text-center text-muted">Você ainda não favoritou nenhum look. ' +
      '<a href="index.html">Explorar looks</a></p>';
    return;
  }

  looksAtuais = looksFavoritos;
  renderCards(looksFavoritos);
}

window.addEventListener("load", initFavoritos);