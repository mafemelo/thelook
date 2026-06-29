const API_URL = "http://localhost:3000/looks";
const CATEGORIAS_URL = "http://localhost:3000/categorias";

let modoEdicao = false;
let looksOriginal = null;

async function fetchCategorias() {
  try {
    const response = await fetch(CATEGORIAS_URL);
    if (!response.ok) {
      throw new Error("Erro ao buscar categorias: " + response.status);
    }
    return await response.json();
  } catch (erro) {
    console.error("Falha ao buscar categorias:", erro);
    return [];
  }
}

function preencherSelectCategorias(categorias, categoriaSelecionada) {
  const select = document.getElementById("categoria");
  if (!select) return;

  select.innerHTML = '<option value="" selected disabled>Selecione uma categoria</option>';

  if (categorias.length === 0) {
    select.innerHTML += '<option value="" disabled>Não foi possível carregar categorias</option>';
    return;
  }

  for (let i = 0; i < categorias.length; i++) {
    const option = document.createElement("option");
    option.value = categorias[i].nome;
    option.textContent = categorias[i].nome;
    select.appendChild(option);
  }

  if (categoriaSelecionada) {
    select.value = categoriaSelecionada;
  }
}

async function fetchLook(id) {
  try {
    const response = await fetch(API_URL + "/" + id);
    if (!response.ok) return null;
    return await response.json();
  } catch (erro) {
    console.error("Falha ao buscar o look para edição:", erro);
    return null;
  }
}

function preencherFormulario(look) {
  document.getElementById("lookId").value = look.id;
  document.getElementById("titulo").value = look.titulo;
  document.getElementById("descricaoCurta").value = look.descricaoCurta;
  document.getElementById("descricaoCompleta").value = look.descricaoCompleta;
  document.getElementById("valor").value = look.valor;
  document.getElementById("imagem").value = look.imagem;
  document.getElementById("tags").value = (look.tags || []).join(", ");
  document.getElementById("destaque").checked = look.destaque === true;
}

function exibirMensagem(tipo, texto) {
  const area = document.getElementById("mensagemFeedback");
  if (!area) return;

  const classeAlerta = tipo === "sucesso" ? "alert-success" : "alert-danger";
  area.innerHTML =
    '<div class="alert ' + classeAlerta + ' mt-3" role="alert">' + texto + '</div>';
}

async function criarLook(novoLook) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoLook)
    });
    if (!response.ok) throw new Error("Erro ao cadastrar: " + response.status);
    return await response.json();
  } catch (erro) {
    console.error("Falha ao cadastrar look:", erro);
    return null;
  }
}

async function atualizarLook(id, lookAtualizado) {
  try {
    const response = await fetch(API_URL + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lookAtualizado)
    });
    if (!response.ok) throw new Error("Erro ao atualizar: " + response.status);
    return await response.json();
  } catch (erro) {
    console.error("Falha ao atualizar look:", erro);
    return null;
  }
}

async function handleSubmit(event) {
  event.preventDefault();

  const tagsTexto = document.getElementById("tags").value;
  const tagsArray = tagsTexto
    .split(",")
    .map(function (tag) { return tag.trim(); })
    .filter(function (tag) { return tag.length > 0; });

  const dadosFormulario = {
    titulo: document.getElementById("titulo").value,
    categoria: document.getElementById("categoria").value,
    descricaoCurta: document.getElementById("descricaoCurta").value,
    descricaoCompleta: document.getElementById("descricaoCompleta").value,
    valor: parseFloat(document.getElementById("valor").value),
    imagem: document.getElementById("imagem").value,
    tags: tagsArray,
    destaque: document.getElementById("destaque").checked
  };

  if (modoEdicao) {
    const id = document.getElementById("lookId").value;

    const lookCompleto = Object.assign({}, looksOriginal, dadosFormulario);

    const resultado = await atualizarLook(id, lookCompleto);

    if (resultado) {
      exibirMensagem(
        "sucesso",
        'Look "' + resultado.titulo + '" atualizado com sucesso! ' +
        '<a href="details.html?id=' + resultado.id + '">Ver o look atualizado</a> ou ' +
        '<a href="index.html">voltar para a Home</a>.'
      );
    } else {
      exibirMensagem("erro", "Não foi possível atualizar o look. Verifique se o JSON Server está rodando.");
    }
  } else {
    const novoLook = Object.assign({}, dadosFormulario, { compras: [], fotos: [] });
    const resultado = await criarLook(novoLook);

    if (resultado) {
      exibirMensagem(
        "sucesso",
        'Look "' + resultado.titulo + '" cadastrado com sucesso! ' +
        '<a href="details.html?id=' + resultado.id + '">Ver o look cadastrado</a> ou ' +
        '<a href="index.html">voltar para a Home</a>.'
      );
      document.getElementById("formCadastroLook").reset();
    } else {
      exibirMensagem("erro", "Não foi possível cadastrar o look. Verifique se o JSON Server está rodando.");
    }
  }
}

async function initCadastro() {
  const usuario = getUsuarioCorrente();
  const ehAdmin = usuario && usuario.admin === true;

  if (!ehAdmin) {
    document.body.innerHTML =
      '<div class="container mt-5"><div class="alert alert-danger">' +
      'Acesso restrito a administradores. ' +
      '<a href="index.html">Voltar para a Home</a>.' +
      '</div></div>';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  let categoriaAtual = null;

  if (id) {
    const look = await fetchLook(id);

    if (look) {
      modoEdicao = true;
      looksOriginal = look;
      categoriaAtual = look.categoria;

      document.getElementById("tituloFormulario").textContent = "Editar Look";
      document.getElementById("botaoSubmit").textContent = "Atualizar Look";
      document.title = "Editar Look - The Look";

      preencherFormulario(look);
    } else {
      exibirMensagem("erro", "Look não encontrado para edição. Verifique o ID ou se o JSON Server está rodando.");
    }
  }

  const categorias = await fetchCategorias();
  preencherSelectCategorias(categorias, categoriaAtual);

  const form = document.getElementById("formCadastroLook");
  if (form) {
    form.addEventListener("submit", handleSubmit);
  }
}

window.onload = initCadastro;