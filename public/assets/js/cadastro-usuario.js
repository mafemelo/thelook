const USUARIOS_API_URL_CADASTRO = "http://localhost:3000/usuarios";

function exibirMensagemCadastro(mensagem, tipo) {
  const area = document.getElementById("mensagemCadastro");
  if (!area) return;

  const classe = tipo === "erro" ? "alert-danger" : "alert-success";
  area.innerHTML = '<div class="alert ' + classe + '" role="alert">' + mensagem + '</div>';
}

async function fetchUsuariosCadastro() {
  try {
    const response = await fetch(USUARIOS_API_URL_CADASTRO);
    if (!response.ok) throw new Error("Erro ao buscar usuários: " + response.status);
    return await response.json();
  } catch (erro) {
    console.error("Falha ao buscar usuários:", erro);
    return [];
  }
}

async function criarUsuario(novoUsuario) {
  try {
    const response = await fetch(USUARIOS_API_URL_CADASTRO, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoUsuario)
    });
    if (!response.ok) throw new Error("Erro ao cadastrar usuário: " + response.status);
    return await response.json();
  } catch (erro) {
    console.error("Falha ao cadastrar usuário:", erro);
    return null;
  }
}

async function handleSubmitCadastroUsuario(event) {
  event.preventDefault();

  const nome = document.getElementById("nome").value;
  const login = document.getElementById("login").value;
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  const usuariosExistentes = await fetchUsuariosCadastro();
  const loginJaExiste = usuariosExistentes.some(function (u) {
    return u.login === login;
  });

  if (loginJaExiste) {
    exibirMensagemCadastro("Esse login já está em uso. Escolha outro.", "erro");
    return;
  }

  const novoUsuario = { nome: nome, login: login, email: email, senha: senha, admin: false };

  const resultado = await criarUsuario(novoUsuario);

  if (resultado) {
    const usuarioCorrente = {
      id: resultado.id,
      nome: resultado.nome,
      login: resultado.login,
      senha: resultado.senha,
      email: resultado.email,
      admin: resultado.admin === true
    };

    sessionStorage.setItem("usuarioCorrente", JSON.stringify(usuarioCorrente));
    window.location.href = "../../index.html";
  } else {
    exibirMensagemCadastro(
      "Não foi possível criar a conta. Verifique se o JSON Server está rodando em http://localhost:3000.",
      "erro"
    );
  }
}

function initCadastroUsuario() {
  const form = document.getElementById("formCadastroUsuario");
  if (form) {
    form.addEventListener("submit", handleSubmitCadastroUsuario);
  }
}

window.addEventListener("load", initCadastroUsuario);