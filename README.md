# Portal de Notícias — Front-end

Trabalho de React da disciplina de PTAC4. O backend já estava pronto (API de autores, postagens e comentários) e eu fiz o front-end que consome essa API.

## O que o sistema faz

- **Notícias:** listar, buscar por texto, ler uma notícia, publicar, editar e excluir.
- **Comentários:** dentro de cada notícia, listar, comentar e excluir.
- **Autores:** listar, cadastrar, editar e excluir.

## Como rodar

1. Deixe a API rodando na porta 3000.
2. Nesta pasta, rode:

```
npm install
npm run dev
```

3. Abra http://localhost:5173

## O que eu usei (conteúdo das Aulas 01 a 07)

- **Vite + React** com componentes funcionais e props.
- **useState** para guardar os dados, os campos dos formulários e os estados de carregando e erro.
- **useEffect + fetch** para buscar os dados da API quando a tela abre.
- **async/await com try/catch/finally** para tratar erros e desligar o "carregando".
- **AbortController** para cancelar a requisição quando o componente sai da tela.
- **Formulários controlados** (`value` + `onChange`) com `e.preventDefault()` e validação antes de enviar.
- **POST, PUT e DELETE** com `Content-Type: application/json` e `JSON.stringify`.
- **map, filter, find e slice** para mostrar e atualizar as listas.
- **Atualização da lista sem refazer o GET:** depois de criar, editar ou excluir, a lista na tela é atualizada direto.
- **Módulo `src/api.js`** com `apiGet`, `apiPost`, `apiPut`, `apiDelete` e a classe `ApiError`, para nenhum componente escrever `fetch` direto.

## Estados da tela

Em todas as telas que buscam dados eu tratei os estados: **carregando** ("Carregando..."), **erro** (mensagem com botão "Tentar novamente"), **vazio** (aviso de que não há itens) e **sucesso** (a lista).

## Como o código está organizado

```
src/
├── api.js                    # funções que falam com a API e o ApiError
├── utils.js                  # procura o nome do autor com find
├── App.jsx                   # abas (Notícias e Autores) e carrega os autores
└── components/
    ├── Postagens.jsx         # lista de notícias, busca e exclusão
    ├── FormPostagem.jsx      # formulário de criar e editar notícia
    ├── PostagemDetalhe.jsx   # leitura da notícia
    ├── Comentarios.jsx       # comentários da notícia
    └── Autores.jsx           # cadastro, edição e exclusão de autores
```

## Observações

- **Regra do backend:** uma notícia só pode ser editada nos 30 minutos depois de publicada. Depois disso a API recusa e o front mostra a mensagem de erro.
- **Cada notícia tem uma categoria só**, porque o backend não aceita mais de uma.
- **Validação nos autores:** o formulário confere nome e e-mail antes de enviar, porque o backend não responde quando algum dos dois falta.
- **`vite.config.js`:** tem duas configurações que não foram ensinadas nas aulas. A primeira (`esbuild jsx automatic`) faz o Vite entender o JSX. A segunda (`proxy`) existe porque o backend não libera CORS, e sem ela o navegador bloquearia as chamadas. O backend não foi alterado.