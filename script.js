// Acervo de Livros - CRUD com localStorage
// Desenvolvimento Web I

// ---------- elementos da página ----------
const form = document.querySelector("#form-livro");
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
const resumo = document.querySelector("#resumo");

// ---------- variáveis ----------
const CHAVE_STORAGE = "acervoLivros";

// array com todos os livros (a tabela é sempre desenhada a partir dele)
let livros = carregarLivros();

// null = estou adicionando um livro novo
// número = estou editando o livro que tem esse id
let idEmEdicao = null;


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
  const termo = campoBusca.value.toLowerCase();
  const livrosFiltrados = livros.filter(function (livro) {
    return (
      livro.titulo.toLowerCase().includes(termo) ||
      livro.autor.toLowerCase().includes(termo)
    );
  });

  // forEach: uma linha da tabela para cada livro
  livrosFiltrados.forEach(function (livro) {
    const linha = document.createElement("tr");

    linha.appendChild(criarCelula(livro.titulo));
    linha.appendChild(criarCelula(livro.autor));
    linha.appendChild(criarCelula(livro.ano));

    // status com uma etiqueta colorida
    // ("Quero Ler" vira a classe "status-quero-ler" no CSS)
    const celulaStatus = document.createElement("td");
    const etiqueta = document.createElement("span");
    etiqueta.textContent = livro.status;
    etiqueta.classList.add(
      "status",
      "status-" + livro.status.toLowerCase().replace(" ", "-")
    );
    celulaStatus.appendChild(etiqueta);
    linha.appendChild(celulaStatus);

    // botões de editar e excluir
    const celulaAcoes = document.createElement("td");
    celulaAcoes.classList.add("acoes");

    const btnEditar = document.createElement("button");
    btnEditar.textContent = "Editar";
    btnEditar.classList.add("btn", "btn-editar");
    btnEditar.addEventListener("click", function () {
      editarLivro(livro.id);
    });

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "Excluir";
    btnExcluir.classList.add("btn", "btn-excluir");
    btnExcluir.addEventListener("click", function () {
      excluirLivro(livro.id);
    });

    celulaAcoes.appendChild(btnEditar);
    celulaAcoes.appendChild(btnExcluir);
    linha.appendChild(celulaAcoes);

    listaLivros.appendChild(linha);
  });

  // mostra a mensagem só quando não tem nenhum livro na lista
  mensagemVazia.hidden = livrosFiltrados.length > 0;

  atualizarResumo();
}

// cria uma célula <td> com um texto.
// Uso textContent (e não innerHTML) para o que a pessoa digitar
// nunca ser interpretado como código HTML.
function criarCelula(texto) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  return celula;
}

// reduce: percorre os livros contando quantos tem em cada status
function atualizarResumo() {
  const contagem = livros.reduce(
    function (total, livro) {
      total[livro.status] = total[livro.status] + 1;
      return total;
    },
    { "Lido": 0, "Lendo": 0, "Quero Ler": 0 }
  );

  resumo.textContent =
    "Total: " + livros.length +
    " | Lidos: " + contagem["Lido"] +
    " | Lendo: " + contagem["Lendo"] +
    " | Quero ler: " + contagem["Quero Ler"];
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

  inputTitulo.focus();
}

// volta o formulário para o modo "adicionar"
function sairDoModoEdicao() {
  idEmEdicao = null;
  form.reset();
  tituloFormulario.textContent = "Adicionar livro";
  btnSalvar.textContent = "Adicionar livro";
  btnCancelar.hidden = true;
}

btnCancelar.addEventListener("click", sairDoModoEdicao);


// ---------- DELETE ----------
function excluirLivro(id) {
  const confirmou = confirm("Tem certeza que deseja excluir este livro?");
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


// ---------- busca ----------
// a cada letra digitada a tabela é desenhada de novo, já filtrada
campoBusca.addEventListener("input", renderizarLista);


// ---------- início ----------
// ao abrir a página, mostra os livros que já estavam salvos
renderizarLista();
