const API_URL = "http://localhost:3000/looks";

async function fetchItem(id) {
  try {
    const response = await fetch(API_URL + "/" + id);
    if (!response.ok) {
      return null;
    }
    const data = await response.json();
    return data;
  } catch (erro) {
    console.error("Falha ao buscar o look:", erro);
    return null;
  }
}

function renderTags(tags) {
  if (!tags || tags.length === 0) return "";
  return tags
    .map(function (tag) {
      return '<span class="badge bg-secondary me-1">' + tag + '</span>';
    })
    .join("");
}

function renderCompras(compras) {
  const areaCompras = document.getElementById("ondeComprar");
  if (!areaCompras || !compras) return;

  areaCompras.innerHTML = "";
  for (let i = 0; i < compras.length; i++) {
    const item = compras[i];
    const card = document.createElement("div");
    card.className = "col-6 col-md-3";
    card.innerHTML =
      '<div class="card h-100 text-center p-3">' +
        '<p class="fw-semibold mb-3">' + item.peca + '</p>' +
        '<a href="' + item.link + '" target="_blank" class="btn btn-dark btn-sm mt-auto">Ver na ' + item.loja + '</a>' +
      '</div>';
    areaCompras.appendChild(card);
  }
}

function renderFotos(fotos) {
  const areaFotos = document.getElementById("fotosLook");
  if (!areaFotos || !fotos) return;

  areaFotos.innerHTML = "";
  for (let i = 0; i < fotos.length; i++) {
    const foto = fotos[i];
    const col = document.createElement("div");
    col.className = "col-6 col-md-4";
    col.innerHTML =
      '<div class="card border-0 shadow-sm">' +
        '<img src="' + foto.imagem + '" class="card-img-top img-foto-look" alt="' + foto.titulo + '">' +
        '<div class="card-body p-2 text-center">' +
          '<small class="text-muted">' + foto.titulo + '</small>' +
        '</div>' +
      '</div>';
    areaFotos.appendChild(col);
  }
}

function renderAcoes(look) {
  const area = document.getElementById("acoesLook");
  if (!area) return;

  const usuario = getUsuarioCorrente();
  const ehAdmin = usuario && usuario.admin === true;

  if (!ehAdmin) {
    area.innerHTML = "";
    return;
  }

  area.innerHTML =
    '<a href="cadastro_look.html?id=' + look.id + '" class="btn btn-outline-dark btn-sm me-2">Editar Look</a>' +
    '<button type="button" class="btn btn-outline-danger btn-sm" id="botaoExcluir">Excluir Look</button>';

  document.getElementById("botaoExcluir").addEventListener("click", function () {
    deletarLook(look.id);
  });
}

async function deletarLook(id) {
  const confirmou = window.confirm("Tem certeza que deseja excluir este look? Essa ação não pode ser desfeita.");
  if (!confirmou) return;

  try {
    const response = await fetch(API_URL + "/" + id, { method: "DELETE" });
    if (!response.ok) {
      throw new Error("Erro ao excluir: " + response.status);
    }
    window.alert("Look excluído com sucesso.");
    window.location.href = "index.html";
  } catch (erro) {
    console.error("Falha ao excluir o look:", erro);
    window.alert("Não foi possível excluir o look. Verifique se o JSON Server está rodando em http://localhost:3000.");
  }
}

async function montarDetalhe() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const infoArea = document.getElementById("infoLook");

  if (!id) {
    infoArea.innerHTML =
      '<p class="text-center text-muted">Nenhum item foi informado na URL. ' +
      'Volte para a home e selecione um look.</p>';
    return;
  }

  const look = await fetchItem(id);

  if (!look) {
    infoArea.innerHTML =
      '<p class="text-center text-muted">Look não encontrado. Verifique se o ID é válido ' +
      'ou se o JSON Server está rodando em http://localhost:3000.</p>';
    return;
  }

  document.title = look.titulo + " - The Look";

  const valorFormatado = look.valor.toFixed(2).replace(".", ",");

  infoArea.innerHTML =
    '<div class="row g-4">' +
      '<div class="col-12 col-md-5">' +
        '<img src="' + look.imagem + '" class="img-fluid rounded" alt="' + look.titulo + '">' +
      '</div>' +
      '<div class="col-12 col-md-7">' +
        '<h2>' + look.titulo + '</h2>' +
        '<p class="fw-semibold fs-5">R$ ' + valorFormatado + '</p>' +
        '<p class="texto-detalhe">' + look.descricaoCompleta + '</p>' +
        '<div class="mb-3">' + renderTags(look.tags) + '</div>' +
        '<table class="tabela-info">' +
          '<tr><td class="rotulo">Categoria</td><td>' + look.categoria + '</td></tr>' +
          '<tr><td class="rotulo">Estilo</td><td>' + (look.estilo || "-") + '</td></tr>' +
          '<tr><td class="rotulo">Ocasião</td><td>' + (look.ocasiao || "-") + '</td></tr>' +
          '<tr><td class="rotulo">Tendência</td><td>' + (look.tendencia || "-") + '</td></tr>' +
          '<tr><td class="rotulo">Combinações</td><td>' + (look.combinacoes || "-") + '</td></tr>' +
        '</table>' +
      '</div>' +
    '</div>';

  renderCompras(look.compras);
  renderFotos(look.fotos);
  renderAcoes(look);
}

window.onload = montarDetalhe;