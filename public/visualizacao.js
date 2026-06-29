const API_URL = "http://localhost:3000/looks";

const PALETA_CORES = [
  "#111111", "#555555", "#9b59b6", "#3498db", "#1abc9c",
  "#e67e22", "#e74c3c", "#2ecc71", "#f1c40f", "#7f8c8d"
];

async function fetchLooks() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Erro ao buscar dados do servidor: " + response.status);
    }
    return await response.json();
  } catch (erro) {
    console.error("Falha ao buscar looks para o dashboard:", erro);
    return [];
  }
}

function processarDadosPorCategoria(looks) {
  const mapa = {};

  looks.forEach(function (look) {
    if (!mapa[look.categoria]) {
      mapa[look.categoria] = { quantidade: 0, somaValor: 0 };
    }
    mapa[look.categoria].quantidade += 1;
    mapa[look.categoria].somaValor += look.valor;
  });

  const categorias = Object.keys(mapa);
  const quantidades = categorias.map(function (c) { return mapa[c].quantidade; });
  const valoresMedios = categorias.map(function (c) {
    return Number((mapa[c].somaValor / mapa[c].quantidade).toFixed(2));
  });

  return { categorias: categorias, quantidades: quantidades, valoresMedios: valoresMedios };
}

function renderGraficoPizza(categorias, quantidades) {
  const ctx = document.getElementById("graficoPizza");
  if (!ctx) return;

  new Chart(ctx, {
    type: "pie",
    data: {
      labels: categorias,
      datasets: [{
        label: "Looks por categoria",
        data: quantidades,
        backgroundColor: PALETA_CORES
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom" },
        tooltip: {
          callbacks: {
            label: function (context) {
              return context.label + ": " + context.raw + " look(s)";
            }
          }
        }
      }
    }
  });
}

function renderGraficoBarras(categorias, valoresMedios) {
  const ctx = document.getElementById("graficoBarras");
  if (!ctx) return;

  new Chart(ctx, {
    type: "bar",
    data: {
      labels: categorias,
      datasets: [{
        label: "Valor médio (R$)",
        data: valoresMedios,
        backgroundColor: "#111111"
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: true }
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              return "R$ " + context.raw.toFixed(2).replace(".", ",");
            }
          }
        }
      }
    }
  });
}

async function initVisualizacao() {
  const looks = await fetchLooks();

  if (looks.length === 0) {
    const area = document.getElementById("areaGraficos");
    if (area) {
      area.innerHTML =
        '<p class="text-center text-muted">Não foi possível carregar os dados. ' +
        'Verifique se o JSON Server está rodando em http://localhost:3000.</p>';
    }
    return;
  }

  const dados = processarDadosPorCategoria(looks);
  renderGraficoPizza(dados.categorias, dados.quantidades);
  renderGraficoBarras(dados.categorias, dados.valoresMedios);
}

window.onload = initVisualizacao;