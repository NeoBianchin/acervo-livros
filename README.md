# 📚 Meu Acervo de Livros

Projeto da atividade prática de Desenvolvimento Web I: uma página única com CRUD completo, guardando os dados no localStorage do navegador.

É um cadastro de livros para organizar o que já li, o que estou lendo e o que quero ler.

## ✅ O que dá para fazer

- **Adicionar** um livro (título, autor, ano e status)
- **Ver** todos os livros em uma tabela, com o total por status
- **Editar** um livro: o botão carrega os dados de volta no formulário
- **Excluir** um livro, com confirmação
- **Buscar** por título ou autor

Tudo fica salvo no navegador, então os livros continuam lá depois de atualizar ou fechar a página.

## 🛠️ Tecnologias

- HTML5 (tags semânticas e validação nativa dos campos)
- CSS3 (Flexbox, Grid e media query para o celular)
- JavaScript ES6+ (DOM, eventos e métodos de array)
- localStorage com JSON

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
6. Tente enviar o formulário vazio ou com ano 500 para ver as validações.

Os dados ficam em F12, aba Application (Chrome), Local Storage, chave `acervoLivros`.

## 📁 Arquivos

- `index.html`: estrutura da página
- `style.css`: estilos
- `script.js`: lógica do CRUD
- `README.md`: este arquivo

## 👤 Autor

Neuraldo Bianchin e Odilon Bianchin
