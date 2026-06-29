const USUARIOS_API_URL = "http://localhost:3000/usuarios";

const CAMINHO_LOGIN = "./modulos/login/index.html";
const CAMINHO_HOME = "../../index.html";

async function fetchUsuarios() {
  try {
    const response = await fetch(USUARIOS_API_URL);
    if (!response.ok) {
      throw new Error("Erro ao buscar usuários: " + response.status);
    }
    return await response.json();
  } catch (erro) {
    console.error("Falha ao buscar usuários:", erro);
    return [];
  }
}

function getUsuarioCorrente() {
  const dados = sessionStorage.getItem("usuarioCorrente");
  return dados ? JSON.parse(dados) : null;
}

function exibirMensagem(mensagem, tipo) {
  const area = document.getElementById("mensagemLogin");
  if (!area) return;

  const classe = tipo === "erro" ? "alert-danger" : "alert-success";
  area.innerHTML = '<div class="alert ' + classe + '" role="alert">' + mensagem + '</div>';
}

async function loginUser(login, senha) {
  const usuarios = await fetchUsuarios();

  const usuarioEncontrado = usuarios.find(function (u) {
    return u.login === login;
  });

  if (!usuarioEncontrado) {
    exibirMensagem("Usuário não encontrado.", "erro");
    return;
  }

  if (usuarioEncontrado.senha !== senha) {
    exibirMensagem("Senha incorreta.", "erro");
    return;
  }

  const usuarioCorrente = {
    id: usuarioEncontrado.id,
    nome: usuarioEncontrado.nome,
    login: usuarioEncontrado.login,
    senha: usuarioEncontrado.senha,
    email: usuarioEncontrado.email,
    admin: usuarioEncontrado.admin === true
  };

  sessionStorage.setItem("usuarioCorrente", JSON.stringify(usuarioCorrente));
  window.location.href = CAMINHO_HOME;
}

function logoutUser() {
  sessionStorage.removeItem("usuarioCorrente");
  window.location.href = CAMINHO_LOGIN;
}

function renderAreaLogin() {
  const area = document.getElementById("areaLogin");
  if (!area) return;

  const usuario = getUsuarioCorrente();

  if (usuario) {
    area.innerHTML =
      '<span class="texto-usuario-logado">Olá, ' + usuario.nome + '</span>' +
      '<span class="separador-login"> | </span>' +
      '<a href="#" id="linkSair">Sair</a>';

    document.getElementById("linkSair").addEventListener("click", function (event) {
      event.preventDefault();
      logoutUser();
    });
  } else {
    area.innerHTML = '<a href="' + CAMINHO_LOGIN + '">Entrar</a>';
  }
}

function conectarFormularioLogin() {
  const form = document.getElementById("formLogin");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const login = document.getElementById("login").value;
    const senha = document.getElementById("senha").value;
    loginUser(login, senha);
  });
}

function atualizarVisibilidadeCadastro() {
  const link = document.getElementById("linkCadastroHeader");
  if (!link) return;

  const usuario = getUsuarioCorrente();
  const ehAdmin = usuario && usuario.admin === true;
  link.style.display = ehAdmin ? "inline-block" : "none";
}

function initLoginApp() {
  conectarFormularioLogin();
  renderAreaLogin();
  atualizarVisibilidadeCadastro();
}

window.addEventListener("load", initLoginApp);