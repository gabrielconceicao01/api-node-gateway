# 🚀 API Gateway & Ingestão Segura de Dados (Node.js + Google Cloud Firestore)

## 💡 Visão Geral do Trabalho
Este projeto representa a **camada de entrada (API Gateway)** de um sistema distribuído em nuvem construído para registrar tarefas e pedidos com rapidez, segurança e custo zero. 

Enquanto esta API em **Node.js** recebe, valida e grava os dados no **Google Cloud Firestore**, um segundo microsserviço independente em **Python** (`api-python-processamento`) consome esses registros para processá-los de forma atômica e gerar relatórios gerenciais.

---

## 🏗️ Arquitetura Atual em Produção

```text
[ Cliente / Sistema Externo ]
         │
         ▼  (Requisição com x-api-key + Rate Limit + Helmet)
[ API Gateway - Node.js / Express ]  ──► Hospedado no Render (CI/CD via GitHub)
         │
         ▼  (Grava registro 'pendente' via Service Account IAM)
[ Google Cloud Firestore (NoSQL) ]
         ▲
         │  (Processamento atômico e relatórios)
[ Microsserviço Analítico - Python ]
```

---

## 📈 Evolução do Projeto: As 3 Etapas (Do Problema ao Resultado)

A arquitetura deste serviço foi amadurecida em **3 etapas práticas**, resolvendo gargalos reais de infraestrutura, arquitetura e segurança:

### Etapa 1: Infraestrutura Cloud e FinOps (Otimização de Custos)
* **O Problema / Defeito:** O plano inicial previa hospedar a aplicação no Google Cloud Run com Cloud Storage, mas a ativação do faturamento para computação exigia validação incompatible com cartões pré-pagos/débito, o que travaria a implantação. Além disso, havia o risco de vazar a chave privada `.json` do Google Cloud ao subir o código em um repositório público no GitHub.
* **A Solução:** Mantive o banco de dados oficial no **Google Cloud Firestore** (dentro da cota gratuita permanente *Spark*) e desacoplei a camada de computação para o **Render** com deploy contínuo conectado ao GitHub. Para proteger as credenciais, removi o arquivo `.json` do repositório e configurei a autenticação para fazer o *parse* dinâmico direto de uma variável de ambiente (`process.env.FIREBASE_CREDENTIALS`).
* **O Resultado:** API rodando em produção com pipeline de CI/CD automatizado e **custo zero**, sem nenhuma chave exposta no histórico do Git.

### Etapa 2: Padronização de Ciclo de Vida para Processamento Assíncrono
* **O Problema / Defeito:** Na primeira versão, os registros de teste eram salvos diretamente com status finalizado (`concluido`), impedindo que o microsserviço parceiro em Python identificasse filas de trabalho reais aguardando processamento.
* **A Solução:** Padronizei a ingestão de dados tanto na rota REST (`POST /tarefas`) quanto na rota de validação (`GET /criar-teste`) para que todo novo registro nasça com `status: "pendente"` e timestamp ISO, sinalizando claramente ao ecossistema que o item está pronto para ser consumido.
* **O Resultado:** Integração ponta a ponta validada, onde cada requisição gravada pelo Node.js dispara imediatamente a disponibilidade do dado para o pipeline de processamento em Python.

### Etapa 3: Blindagem de Segurança e Proteção contra Abuso
* **O Problema / Defeito:** Com as URLs públicas no ar, qualquer usuário ou robô que descobrisse os endpoints poderia disparar milhares de requisições seguidas, gravando dados não autorizados e esgotando a cota diária gratuita de leitura/escrita do Firestore.
* **A Solução:** Implementei três camadas de defesa na aplicação:
  1. **Autenticação por API Key:** Middleware (`autenticarApiKey`) que exige o envio da chave secreta via cabeçalho `x-api-key` (ou parâmetro `key`), bloqueando invasões com HTTP `401 Unauthorized`.
  2. **Rate Limiting:** Uso do `express-rate-limit` (com `trust proxy` ativado) limitando cada IP a **15 requisições por minuto**.
  3. **Hardening HTTP:** Adição do `helmet` para proteger cabeçalhos contra ataques web comuns (XSS, clickjacking) e trava de payload máximo (`10kb`).
* **O Resultado:** API protegida contra acessos anônimos, spam e ataques automatizados, garantindo estabilidade e previsibilidade de consumo no banco na nuvem.

---

## 🛠️ Stack e Ferramentas Utilizadas

* **Linguagem & Framework:** Node.js + Express.js
* **Segurança & Controle de Tráfego:** Helmet, Express Rate Limit, API Key Authentication
* **Banco de Dados em Nuvem:** Google Cloud Firestore (via Firebase Admin SDK)
* **Hospedagem & CI/CD:** Render + GitHub (deploy automático a cada `git push` na branch `main`)

---

## 🔌 Endpoints Disponíveis

| Método | Rota | Autenticação | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Pública | Health check confirmando que a API blindada está online. |
| `GET` | `/criar-teste` | Exige `API Key` | Cria um registro de teste com status `pendente` no Firestore. |
| `POST` | `/tarefas` | Exige `API Key` | Grava um novo documento `{ "titulo", "descricao" }` na coleção `tarefas`. |

---

## 🔗 Repositório Complementar (Etapa Seguinte do Fluxo)
* **Microsserviço Python:** Acesse `api-python-processamento` para ver a segunda metade da arquitetura, responsável pelo processamento atômico e geração de relatórios.
