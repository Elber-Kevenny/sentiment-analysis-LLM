# Sentiment Analysis (`sentiment-analysis-LLM`)

LLM integrada a linha de comando (**CLI**) em Node.js  para processamento de linguagem natural e **análise de sentimento** de entradas textuais (como um diário), com correção ortográfica, visualização gráfica no terminal e persistência de scores no **MongoDB** via **Docker Compose**.

---

## Stack e Ferramentas

* **Runtime & Módulos:** Node.js com `"type": "module"` (`src/index.js`) e `dotenv` para variáveis de ambiente.
* **Interface CLI:** `prompt` para interação no terminal e `asciichart` para plotar gráficos de evolução/scores direto na CLI.
* **NLP & Pré-processamento:**
  * `@nlpjs/core` e `@nlpjs/lang-pt` (suporte a processamento em português)
  * `natural` (ferramentas clássicas de NLP em Node.js)
  * `typo-js`, `dictionary-pt` e `dictionary-en` (verificação/correção ortográfica com dicionários)
* **Banco de Dados & Infraestrutura:** MongoDB (`mongodb`) rodando em container via Docker Compose (`src/infra/compose.yaml`).
* **Qualidade de Código & Commits:** `prettier` (formatação) e Commitizen (`cz` com `cz-conventional-changelog` para commits padronizados).

---

## Pré-requisitos

* **Node.js** (use o comando nvm install)
* **Docker** e **Docker Compose** (`docker compose`)
* **npm**

---

## Instalação e Configuração

1. Instale as dependências do projeto:
   ```bash
   npm install
   nvm install
   ```

2. Configure as variáveis de ambiente (ex.: URI de conexão do MongoDB com credenciais e `authSource=admin`, caso esteja usando autenticação no container):
   ```env
   MONGO_URL=mongodb://root:example@localhost:27017/sentiment_analyzer?authSource=admin
   ```

---

## Scripts Disponíveis

| Script | Comando | Descrição |
| :--- | :--- | :--- |
| `dev` | `npm run services:mongo:up && node src/index.js` | Sobe o MongoDB em background e inicia a aplicação CLI |
| `services:mongo:up` | `docker compose -f src/infra/compose.yaml up -d` | Inicia o container do MongoDB |
| `services:mongo:down` | `docker compose -f src/infra/compose.yaml down` | Para e remove o container do MongoDB |
| `lint:prettier:check` | `prettier --check .` | Verifica a formatação do código com Prettier |
| `lint:prettier:write` | `prettier --write .` | Aplica a formatação automática com Prettier |
| `commit` | `cz` | Abre o assistente interativo de commit convencional |

---

## Como Usar

Para iniciar o banco e rodar a ferramenta no terminal:

```bash
npm run dev
```

Durante a execução:
1. O serviço do MongoDB é iniciado via Docker Compose (`src/infra/compose.yaml`).
2. A CLI solicita o texto via `prompt`, aplica o pipeline de processamento/análise de sentimento e exibe os resultados e gráficos no terminal com `asciichart`.
3. Os registros/scores são armazenados no MongoDB para acompanhamento histórico.

Para encerrar os serviços do Docker ao final:

```bash
npm run services:mongo:down
```



