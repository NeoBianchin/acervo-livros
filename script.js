// Acervo de Livros - CRUD com localStorage
// Desenvolvimento Web I

// ---------- elementos da página ----------
const form = document.querySelector("#form-livro");
const cartaoForm = document.querySelector("#cartao-form");
const inputTitulo = document.querySelector("#titulo");
const inputAutor = document.querySelector("#autor");
const inputAno = document.querySelector("#ano");
const selectStatus = document.querySelector("#status");

const tituloFormulario = document.querySelector("#titulo-formulario");
const btnSalvar = document.querySelector("#btn-salvar");
const btnCancelar = document.querySelector("#btn-cancelar");

const listaLivros = document.querySelector("#lista-livros");
const mensagemVazia = document.querySelector("#mensagem-vazia");
const campoBusca = document.querySelector("#busca");

// partes da "estante" no cabeçalho (barra + números)
const barraEstante = document.querySelector("#barra-estante");
const segLido = document.querySelector("#seg-lido");
const segLendo = document.querySelector("#seg-lendo");
const segQueroLer = document.querySelector("#seg-quero-ler");
const nTotal = document.querySelector("#n-total");
const nLido = document.querySelector("#n-lido");
const nLendo = document.querySelector("#n-lendo");
const nQueroLer = document.querySelector("#n-quero-ler");

// busca de livros na internet (API)
const campoApi = document.querySelector("#api-termo");
const btnApi = document.querySelector("#api-btn");
const statusApi = document.querySelector("#api-status");
const listaApi = document.querySelector("#api-resultados");

// botões da barra e da legenda que filtram por status
const botoesStatus = document.querySelectorAll("#resumo [data-status]");

// ---------- variáveis ----------
const CHAVE_STORAGE = "acervoLivros";

// cores possíveis para a "lombada" de cada livro
const CORES_LOMBADA = [
  "#1f6b55", "#8a2a3b", "#c8892a", "#2f5f9e",
  "#6b3f8f", "#1c7c8c", "#a34a2a", "#5a6b2a"
];

// array com todos os livros (a tabela é sempre desenhada a partir dele)
let livros = carregarLivros();

// null = estou adicionando um livro novo
// número = estou editando o livro que tem esse id
let idEmEdicao = null;

// "" = mostra todos; "Lido", "Lendo" ou "Quero Ler" = só esse status
let filtroStatus = "";


// ---------- localStorage ----------
// O localStorage só guarda texto, então uso JSON.stringify para salvar
// e JSON.parse para ler de volta como array.

function carregarLivros() {
  const textoSalvo = localStorage.getItem(CHAVE_STORAGE);

  // primeira vez que abre o site, ainda não tem nada salvo
  if (textoSalvo === null) {
    return [];
  }

  // o try/catch evita que a página quebre se o texto salvo estiver
  // estragado (por exemplo, se alguém mexer no localStorage na mão)
  try {
    const dados = JSON.parse(textoSalvo);
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    console.error("Dados salvos inválidos, começando com a lista vazia.", erro);
    return [];
  }
}

function salvarLivros() {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(livros));
}


// ---------- CREATE e UPDATE ----------
// O mesmo formulário serve para cadastrar e para editar.
// Quem decide é a variável idEmEdicao.
form.addEventListener("submit", function (event) {
  event.preventDefault(); // não deixa a página recarregar

  // pego o que foi digitado e monto um objeto
  const dadosDoForm = {
    titulo: inputTitulo.value.trim(),
    autor: inputAutor.value.trim(),
    ano: Number(inputAno.value),
    status: selectStatus.value
  };

  if (idEmEdicao === null) {
    // CREATE: o Date.now() gera um número diferente a cada vez,
    // então uso como id único
    const novoLivro = { id: Date.now(), ...dadosDoForm };
    livros.push(novoLivro);
  } else {
    // UPDATE: o map percorre os livros e troca só o que está sendo editado
    livros = livros.map(function (livro) {
      if (livro.id === idEmEdicao) {
        return { id: livro.id, ...dadosDoForm };
      }
      return livro;
    });
  }

  salvarLivros();
  sairDoModoEdicao();
  renderizarLista();
});


// ---------- READ ----------
// Desenha a tabela toda. Chamo essa função ao abrir a página
// e sempre que alguma coisa muda.
function renderizarLista() {
  listaLivros.innerHTML = ""; // limpa a tabela antes de desenhar de novo

  // filter: fica só com os livros que combinam com o texto da busca
  // (título, autor ou status)
  const termo = campoBusca.value.toLowerCase();
  const livrosFiltrados = livros.filter(function (livro) {
    // 1) filtro de status escolhido na barra/legenda (vazio = todos)
    if (filtroStatus !== "" && livro.status !== filtroStatus) {
      return false;
    }
    // 2) texto da busca
    return (
      livro.titulo.toLowerCase().includes(termo) ||
      livro.autor.toLowerCase().includes(termo) ||
      livro.status.toLowerCase().includes(termo)
    );
  });

  // forEach: uma linha da tabela para cada livro
  livrosFiltrados.forEach(function (livro) {
    const linha = document.createElement("tr");

    // a cor da lombada fica numa variável CSS (--lombada) dessa linha
    linha.style.setProperty("--lombada", corDaLombada(livro.titulo));

    linha.appendChild(criarCelula(livro.titulo, "col-titulo"));
    linha.appendChild(criarCelula(livro.autor, "col-autor"));
    linha.appendChild(criarCelula(livro.ano, "col-ano"));

    // status com uma etiqueta colorida
    // ("Quero Ler" vira a classe "status-quero-ler" no CSS)
    const celulaStatus = document.createElement("td");
    celulaStatus.classList.add("col-status");
    const etiqueta = document.createElement("span");
    etiqueta.textContent = livro.status;
    etiqueta.classList.add(
      "status",
      "status-" + livro.status.toLowerCase().replace(" ", "-")
    );
    celulaStatus.appendChild(etiqueta);
    linha.appendChild(celulaStatus);

    // botões de editar e excluir (dentro de uma div para ficarem lado a lado)
    const celulaAcoes = document.createElement("td");
    celulaAcoes.classList.add("acoes");
    const grupoAcoes = document.createElement("div");
    grupoAcoes.classList.add("grupo-acoes");

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.classList.add("btn", "btn-editar");
    btnEditar.setAttribute("aria-label", "Editar " + livro.titulo);
    btnEditar.addEventListener("click", function () {
      editarLivro(livro.id);
    });

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.classList.add("btn", "btn-excluir");
    btnExcluir.setAttribute("aria-label", "Excluir " + livro.titulo);
    btnExcluir.addEventListener("click", function () {
      excluirLivro(livro.id);
    });

    grupoAcoes.appendChild(btnEditar);
    grupoAcoes.appendChild(btnExcluir);
    celulaAcoes.appendChild(grupoAcoes);
    linha.appendChild(celulaAcoes);

    listaLivros.appendChild(linha);
  });

  // mostra a mensagem só quando não tem nenhum livro na lista
  // (o texto muda: estante vazia ou busca sem resultado)
  mensagemVazia.hidden = livrosFiltrados.length > 0;
  if (livros.length === 0) {
    mensagemVazia.textContent =
      "Sua estante está vazia. Use o formulário para adicionar o primeiro livro.";
  } else {
    mensagemVazia.textContent = "Nenhum livro encontrado para esse filtro ou busca.";
  }

  atualizarResumo();
}

// cria uma célula <td> com um texto e uma classe (para o CSS).
// Uso textContent (e não innerHTML) para o que a pessoa digitar
// nunca ser interpretado como código HTML.
function criarCelula(texto, classe) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  celula.classList.add(classe);
  return celula;
}

// escolhe uma cor da lista a partir do título. Como depende só do título,
// o mesmo livro sempre tem a mesma cor.
function corDaLombada(titulo) {
  let soma = 0;
  for (let i = 0; i < titulo.length; i++) {
    soma = soma + titulo.charCodeAt(i);
  }
  return CORES_LOMBADA[soma % CORES_LOMBADA.length];
}

// reduce: percorre os livros contando quantos tem em cada status.
// Depois atualiza os números e o tamanho de cada trecho da barra.
function atualizarResumo() {
  const contagem = livros.reduce(
    function (total, livro) {
      total[livro.status] = total[livro.status] + 1;
      return total;
    },
    { "Lido": 0, "Lendo": 0, "Quero Ler": 0 }
  );

  nTotal.textContent = livros.length;
  nLido.textContent = contagem["Lido"];
  nLendo.textContent = contagem["Lendo"];
  nQueroLer.textContent = contagem["Quero Ler"];

  // o flex-grow define a fatia de cada status (0 = trecho some)
  segLido.style.flexGrow = contagem["Lido"];
  segLendo.style.flexGrow = contagem["Lendo"];
  segQueroLer.style.flexGrow = contagem["Quero Ler"];

  // marca o filtro ativo (aria-pressed + classe "ativo" para o CSS)
  botoesStatus.forEach(function (botao) {
    const ativo = botao.dataset.status === filtroStatus;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-pressed", ativo);
  });
  barraEstante.classList.toggle("filtrando", filtroStatus !== "");

  // trecho sem livros não precisa ser clicável
  segLido.disabled = contagem["Lido"] === 0;
  segLendo.disabled = contagem["Lendo"] === 0;
  segQueroLer.disabled = contagem["Quero Ler"] === 0;

  // texto alternativo para leitores de tela
  barraEstante.setAttribute(
    "aria-label",
    livros.length === 0
      ? "Nenhum livro cadastrado"
      : contagem["Lido"] + " lidos, " + contagem["Lendo"] + " lendo, " +
        contagem["Quero Ler"] + " para ler"
  );
}


// ---------- UPDATE (carregar o livro no formulário) ----------
// Aqui só preencho o formulário. Quem salva a alteração é o
// evento submit lá em cima.
function editarLivro(id) {
  const livro = livros.find(function (item) {
    return item.id === id;
  });

  inputTitulo.value = livro.titulo;
  inputAutor.value = livro.autor;
  inputAno.value = livro.ano;
  selectStatus.value = livro.status;

  // entra no modo edição
  idEmEdicao = id;
  tituloFormulario.textContent = "Editar livro";
  btnSalvar.textContent = "Salvar alterações";
  btnCancelar.hidden = false;
  cartaoForm.classList.add("editando"); // destaque visual no cartão

  inputTitulo.focus();
}

// volta o formulário para o modo "adicionar"
function sairDoModoEdicao() {
  idEmEdicao = null;
  form.reset();
  tituloFormulario.textContent = "Adicionar livro";
  btnSalvar.textContent = "Adicionar livro";
  btnCancelar.hidden = true;
  cartaoForm.classList.remove("editando");
}

btnCancelar.addEventListener("click", sairDoModoEdicao);


// ---------- DELETE ----------
// Pergunta numa caixa da própria página (<dialog>) e devolve true/false.
// Não uso o confirm() do navegador porque ele pode ser bloqueado pelo
// "impedir que esta página crie mais diálogos", e aí nunca mais exclui.
function confirmarExclusao(titulo) {
  const dialogo = document.querySelector("#dialogo-excluir");
  document.querySelector("#dialogo-texto").textContent =
    "\"" + titulo + "\" será removido do seu acervo.";

  return new Promise(function (resolve) {
    dialogo.returnValue = ""; // Esc ou clique fora = não excluir
    dialogo.addEventListener(
      "close",
      function () {
        resolve(dialogo.returnValue === "excluir");
      },
      { once: true }
    );
    dialogo.showModal();
  });
}

// clicar no fundo escuro fecha a caixa sem excluir
document.querySelector("#dialogo-excluir").addEventListener("click", function (event) {
  if (event.target === event.currentTarget) {
    event.currentTarget.close();
  }
});

async function excluirLivro(id) {
  const livro = livros.find(function (item) {
    return item.id === id;
  });
  if (!livro) {
    return;
  }

  const confirmou = await confirmarExclusao(livro.titulo);
  if (!confirmou) {
    return;
  }

  // filter: cria um array novo sem o livro que tem esse id
  livros = livros.filter(function (livro) {
    return livro.id !== id;
  });

  // se estava editando justamente esse livro, limpa o formulário
  if (idEmEdicao === id) {
    sairDoModoEdicao();
  }

  salvarLivros();
  renderizarLista();
}


// ---------- filtro por status (clique na barra ou na legenda) ----------
// Clicar no status que já está ativo tira o filtro. "Total" também tira.
botoesStatus.forEach(function (botao) {
  botao.addEventListener("click", function () {
    const status = botao.dataset.status;
    filtroStatus = status === filtroStatus ? "" : status;
    renderizarLista();
  });
});


// ---------- busca ----------
// a cada letra digitada a tabela é desenhada de novo, já filtrada
campoBusca.addEventListener("input", renderizarLista);


// ---------- API DE LIVROS ----------
// Busca livros na internet para preencher o formulário sem digitar tudo.
// 1) Google Books (não precisa de chave para buscas simples)
// 2) Se falhar, tenta a Open Library (grátis e aberta)
// As duas respostas são convertidas para o mesmo formato:
// { titulo, autor, ano, capa }

const MAX_RESULTADOS = 8;
let numeroDaBusca = 0; // evita que uma resposta antiga apareça por cima de uma nova

async function buscarGoogleBooks(termo) {
  const url =
    "https://www.googleapis.com/books/v1/volumes?printType=books&maxResults=" +
    MAX_RESULTADOS + "&q=" + encodeURIComponent(termo);

  const resposta = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!resposta.ok) {
    throw new Error("Google Books respondeu " + resposta.status);
  }
  const dados = await resposta.json();

  // "items" não existe quando não há resultados
  return (dados.items || []).map(function (item) {
    const info = item.volumeInfo || {};
    const capa = info.imageLinks && (info.imageLinks.thumbnail || info.imageLinks.smallThumbnail);
    return {
      titulo: info.title || "",
      autor: (info.authors || []).join(", "),
      // publishedDate pode ser "1899", "1899-05" ou "1899-05-01"
      ano: Number((info.publishedDate || "").slice(0, 4)) || null,
      capa: capa ? capa.replace("http://", "https://") : ""
    };
  });
}

async function buscarOpenLibrary(termo) {
  const url =
    "https://openlibrary.org/search.json?fields=title,author_name,first_publish_year,cover_i&limit=" +
    MAX_RESULTADOS + "&q=" + encodeURIComponent(termo);

  const resposta = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!resposta.ok) {
    throw new Error("Open Library respondeu " + resposta.status);
  }
  const dados = await resposta.json();

  return (dados.docs || []).map(function (doc) {
    return {
      titulo: doc.title || "",
      autor: (doc.author_name || []).join(", "),
      ano: doc.first_publish_year || null,
      capa: doc.cover_i
        ? "https://covers.openlibrary.org/b/id/" + doc.cover_i + "-M.jpg"
        : ""
    };
  });
}

async function buscarNaApi(termo) {
  let resultados;
  try {
    resultados = await buscarGoogleBooks(termo);
  } catch (erro) {
    console.warn("Google Books falhou, tentando Open Library.", erro);
    resultados = await buscarOpenLibrary(termo);
  }
  // descarta o que veio sem título
  return resultados.filter(function (livro) {
    return livro.titulo !== "";
  });
}

function mostrarStatusApi(texto) {
  statusApi.textContent = texto;
  statusApi.hidden = texto === "";
}

async function pesquisarLivros() {
  const termo = campoApi.value.trim();
  if (termo.length < 2) {
    mostrarStatusApi("Digite pelo menos 2 letras para buscar.");
    return;
  }

  const minhaBusca = ++numeroDaBusca;
  btnApi.disabled = true;
  listaApi.innerHTML = "";
  mostrarStatusApi("Buscando...");

  try {
    const resultados = await buscarNaApi(termo);
    if (minhaBusca !== numeroDaBusca) return; // chegou uma busca mais nova

    if (resultados.length === 0) {
      mostrarStatusApi("Nenhum livro encontrado. Tente outro título ou autor.");
    } else {
      mostrarStatusApi("Escolha um livro para preencher o formulário:");
      resultados.forEach(function (livro) {
        listaApi.appendChild(criarItemApi(livro));
      });
    }
  } catch (erro) {
    if (minhaBusca !== numeroDaBusca) return;
    console.error("Erro ao buscar livros:", erro);
    mostrarStatusApi("Não foi possível buscar agora. Verifique a internet e tente de novo.");
  } finally {
    if (minhaBusca === numeroDaBusca) btnApi.disabled = false;
  }
}

// monta um item da lista de resultados (capa + dados + botão "Usar")
function criarItemApi(livro) {
  const item = document.createElement("li");
  item.classList.add("api-item");

  const capa = document.createElement("div");
  capa.classList.add("api-capa");
  if (livro.capa) {
    const img = document.createElement("img");
    img.src = livro.capa;
    img.alt = "";
    img.loading = "lazy";
    capa.appendChild(img);
  }

  const dados = document.createElement("div");
  dados.classList.add("api-dados");
  const titulo = document.createElement("strong");
  titulo.textContent = livro.titulo;
  const detalhe = document.createElement("span");
  detalhe.textContent =
    (livro.autor || "Autor desconhecido") + (livro.ano ? " · " + livro.ano : "");
  dados.appendChild(titulo);
  dados.appendChild(detalhe);

  const btnUsar = document.createElement("button");
  btnUsar.type = "button";
  btnUsar.textContent = "Usar";
  btnUsar.classList.add("btn", "btn-editar");
  btnUsar.setAttribute("aria-label", "Usar " + livro.titulo + " no formulário");
  btnUsar.addEventListener("click", function () {
    usarLivroDaApi(livro);
  });

  item.appendChild(capa);
  item.appendChild(dados);
  item.appendChild(btnUsar);
  return item;
}

// copia os dados do resultado para o formulário.
// O status a pessoa escolhe, porque a API não sabe se ela já leu o livro.
function usarLivroDaApi(livro) {
  inputTitulo.value = livro.titulo;
  inputAutor.value = livro.autor;
  // o campo só aceita de 1000 a 2100; fora disso deixa vazio para digitar
  inputAno.value = livro.ano >= 1000 && livro.ano <= 2100 ? livro.ano : "";
  selectStatus.value = "";

  listaApi.innerHTML = "";
  mostrarStatusApi("Dados preenchidos. Escolha o status e salve o livro.");

  // se faltou algum dado, leva o foco para ele; senão vai direto para o status
  const primeiroVazio = [inputAutor, inputAno].find(function (campo) {
    return campo.value === "";
  });
  (primeiroVazio || selectStatus).focus();
}

btnApi.addEventListener("click", pesquisarLivros);
campoApi.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    pesquisarLivros();
  }
});


// ---------- início ----------
// ao abrir a página, mostra os livros que já estavam salvos
renderizarLista();
