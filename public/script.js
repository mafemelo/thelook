const API_URL = "http://localhost:3000/looks";

let looksAtuais = [];

let termoPesquisaAtual = "";

function aplicarFiltroEAtualizar() {
  const termo = termoPesquisaAtual.trim().toLowerCase();

  if (termo === "") {
    renderCards(looksAtuais);
    return;
  }

  const filtrados = looksAtuais.filter(function (look) {
    const titulo = (look.titulo || "").toLowerCase();
    const descricao = (look.descricaoCurta || "").toLowerCase();
    return titulo.indexOf(termo) !== -1 || descricao.indexOf(termo) !== -1;
  });

  renderCards(filtrados);
}

function conectarPesquisa() {
  const campo = document.getElementById("campoPesquisa");
  if (!campo) return;

  campo.addEventListener("input", function () {
    termoPesquisaAtual = campo.value;
    aplicarFiltroEAtualizar();
  });
}

async function fetchItems() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Erro ao buscar dados do servidor: " + response.status);
    }
    const data = await response.json();
    return data;
  } catch (erro) {
    console.error("Falha ao buscar looks:", erro);
    return [];
  }
}

function getFavoritos(idUsuario) {
  const dados = localStorage.getItem("favoritos_" + idUsuario);
  return dados ? JSON.parse(dados) : [];
}

function salvarFavoritos(idUsuario, favoritos) {
  localStorage.setItem("favoritos_" + idUsuario, JSON.stringify(favoritos));
}

function isFavorito(idLook) {
  const usuario = getUsuarioCorrente();
  if (!usuario) return false;
  const favoritos = getFavoritos(usuario.id);
  return favoritos.indexOf(idLook) !== -1;
}

function alternarFavorito(idLook) {
  const usuario = getUsuarioCorrente();

  if (!usuario) {
    alert("Você precisa estar logado para favoritar looks.");
    window.location.href = "./modulos/login/index.html";
    return;
  }

  const favoritos = getFavoritos(usuario.id);
  const indice = favoritos.indexOf(idLook);

  if (indice === -1) {
    favoritos.push(idLook);
  } else {
    favoritos.splice(indice, 1);
  }

  salvarFavoritos(usuario.id, favoritos);

  aplicarFiltroEAtualizar();
}

function createCard(item) {
  const col = document.createElement("div");
  col.className = "col";

  const valorFormatado = item.valor.toFixed(2).replace(".", ",");
  const favoritado = isFavorito(item.id);
  const classeFavorito = favoritado ? "favoritado" : "";
  const iconeFavorito = favoritado ? "♥" : "♡";

  col.innerHTML =
    '<div class="card h-100 shadow-sm ' + classeFavorito + '">' +
      '<button type="button" class="btn-favoritar" data-id="' + item.id + '" aria-label="Favoritar look">' + iconeFavorito + '</button>' +
      '<a href="details.html?id=' + item.id + '">' +
        '<img src="' + item.imagem + '" class="card-img-top img-card-look" alt="' + item.titulo + '">' +
      '</a>' +
      '<div class="card-body">' +
        '<h5 class="card-title">' +
          '<a href="details.html?id=' + item.id + '" class="text-decoration-none text-dark">' + item.titulo + '</a>' +
        '</h5>' +
        '<p class="card-text text-muted">' + item.descricaoCurta + '</p>' +
        '<p class="fw-semibold mb-0">R$ ' + valorFormatado + '</p>' +
      '</div>' +
      '<div class="card-footer d-flex justify-content-between align-items-center">' +
        '<span class="badge bg-dark">' + item.categoria + '</span>' +
        '<a href="details.html?id=' + item.id + '" class="btn btn-sm btn-outline-dark">Ver detalhes</a>' +
      '</div>' +
    '</div>';

  const botaoFavoritar = col.querySelector(".btn-favoritar");
  botaoFavoritar.addEventListener("click", function (event) {
    event.preventDefault();
    alternarFavorito(item.id);
  });

  return col;
}

function renderCards(items) {
  const container = document.getElementById("listaLooks");
  if (!container) return;

  container.innerHTML = "";
  for (let i = 0; i < items.length; i++) {
    container.appendChild(createCard(items[i]));
  }
}

function montarSlider(items) {
  const destaques = items.filter(function (item) {
    return item.destaque === true;
  });

  const inner = document.getElementById("sliderInner");
  const indicators = document.getElementById("sliderIndicators");
  if (!inner || !indicators) return;

  inner.innerHTML = "";
  indicators.innerHTML = "";

  for (let i = 0; i < destaques.length; i++) {
    const look = destaques[i];
    const classe = i === 0 ? "carousel-item active" : "carousel-item";

    const slide = document.createElement("div");
    slide.className = classe;
    slide.innerHTML =
      '<img src="' + look.imagem + '" class="d-block w-100 img-slider" alt="' + look.titulo + '">' +
      '<div class="carousel-caption d-none d-md-block">' +
        '<a href="details.html?id=' + look.id + '" class="btn btn-light btn-sm">Ver look</a>' +
      '</div>';
    inner.appendChild(slide);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("data-bs-target", "#slider");
    dot.setAttribute("data-bs-slide-to", i);
    dot.setAttribute("aria-label", "Slide " + (i + 1));
    if (i === 0) {
      dot.className = "active";
      dot.setAttribute("aria-current", "true");
    }
    indicators.appendChild(dot);
  }
}

async function init() {
  const items = await fetchItems();

  if (items.length === 0) {
    const container = document.getElementById("listaLooks");
    if (container) {
      container.innerHTML =
        '<p class="text-center text-muted">Não foi possível carregar os looks. ' +
        'Verifique se o JSON Server está rodando em http://localhost:3000.</p>';
    }
    return;
  }

  looksAtuais = items;
  montarSlider(items);
  conectarPesquisa();
  aplicarFiltroEAtualizar();
}

window.addEventListener("load", function () {
  if (document.body.id === "pagina-index") {
    init();
  }
});