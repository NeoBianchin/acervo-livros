# 📚 Meu Acervo de Livros

Projeto da atividade prática de Desenvolvimento Web I: uma página única com CRUD completo, guardando os dados no localStorage do navegador.

É um cadastro de livros para organizar o que já li, o que estou lendo e o que quero ler.

## ✅ O que dá para fazer

- **Adicionar** um livro (título, autor, ano e status)
- **Ver** todos os livros em uma tabela, com o total por status
- **Editar** um livro: o botão carrega os dados de volta no formulário
- **Excluir** um livro, com confirmação
- **Buscar** por título ou autor
- **Buscar na internet** (API de livros): pesquisa por título, autor ou ISBN e preenche o formulário com o resultado escolhido

Tudo fica salvo no navegador, então os livros continuam lá depois de atualizar ou fechar a página.

## 🛠️ Tecnologias

- HTML5 (tags semânticas e validação nativa dos campos)
- CSS3 (Flexbox, Grid, variáveis de cor, modo escuro automático e media query para o celular)
- JavaScript ES6+ (DOM, eventos e métodos de array)
- localStorage com JSON
- `fetch` com `async/await` para consumir a API do Google Books (com a Open Library como reserva)
- Google Fonts (Literata e Figtree), com fontes de reserva caso fique sem internet

## 🌐 API de livros

Acima do formulário há o campo **Buscar livro na internet**.

1. Digite um título, autor ou ISBN e clique em **Buscar** (ou aperte Enter).
2. A função `buscarGoogleBooks()` consulta `https://www.googleapis.com/books/v1/volumes`. Se der erro (por exemplo, limite de uso), `buscarOpenLibrary()` consulta `https://openlibrary.org/search.json`.
3. As duas respostas são convertidas para o mesmo formato (`titulo`, `autor`, `ano`, `capa`) e viram uma lista com capa.
4. Em **Usar**, título, autor e ano vão para o formulário. O status você escolhe, e o livro entra no acervo pelo mesmo `submit` de sempre.

Nenhuma das duas APIs precisa de chave. Precisa de internet só para buscar; o resto do acervo continua funcionando offline.

## 🎨 Visual

- **Tema de biblioteca:** verde-escuro, dourado e vinho, com uma prateleira de livros desenhada em SVG no cabeçalho.
- **Ficha de catálogo:** o formulário tem furo no alto e linha vermelha, e ganha um marcador de página no canto quando você está editando.
- **Ícones nos status:** check (Lido), livro aberto (Lendo) e marcador de página (Quero ler).
- **Estante no cabeçalho:** uma barra mostra a proporção de livros Lidos, Lendo e Quero ler, junto com os totais.
- **Lombada colorida:** cada livro tem uma faixa de cor na lateral, escolhida a partir do título.
- **Modo escuro:** acompanha a configuração do sistema (`prefers-color-scheme`).
- **Celular:** abaixo de 640px, cada linha da tabela vira um cartão, sem rolagem lateral.
- As cores e as fontes ficam nas variáveis do `:root` no `style.css`.

## 🧠 Como funciona

1. Ao abrir a página, `carregarLivros()` lê o localStorage com `getItem` e `JSON.parse` e guarda tudo no array `livros`.
2. Ao enviar o formulário, o evento `submit` é capturado e o `event.preventDefault()` evita que a página recarregue.
3. Cada livro recebe um id único com `Date.now()`. É por ele que o código sabe qual livro editar ou excluir.
4. A função `renderizarLista()` monta a tabela a partir do array.
5. Depois de criar, editar ou excluir, `salvarLivros()` grava o array com `setItem` e `JSON.stringify`.

Métodos de array usados: `forEach` (montar as linhas), `filter` (busca e exclusão), `map` (atualizar um livro), `reduce` (contar por status) e `find` (achar o livro a editar).

## ▶️ Como rodar

Baixe ou clone o repositório e abra o `index.html` no navegador. Não precisa instalar nada.

## 🧪 Como testar

1. Cadastre uns 3 livros com status diferentes.
2. Atualize a página (F5) e veja se os livros continuam.
3. Clique em Editar, mude algo e salve.
4. Use a busca.
5. Exclua um livro e atualize a página para ver que ele não volta.
6. Busque "Dom Casmurro" no campo da internet, clique em Usar e salve.
7. Tente enviar o formulário vazio ou com ano 500 para ver as validações.

Os dados ficam em F12, aba Application (Chrome), Local Storage, chave `acervoLivros`.

## 📁 Arquivos

- `index.html`: estrutura da página
- `style.css`: estilos
- `script.js`: lógica do CRUD
- `README.md`: este arquivo

## 👤 Autores

Neuraldo Bianchin e Odilon Bianchin
