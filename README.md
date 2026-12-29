# 🚀 API Gateway & Ingestão de Dados (Node.js + Google Cloud Firestore)

## 💡 O que este projeto faz na prática (Visão do Trabalho)
Este projeto simula o fluxo real de um **sistema corporativo de gestão de tarefas e pedidos em nuvem** dividido em microsserviços.

Na prática, quando um cliente ou sistema externo precisa registrar uma nova solicitação (como uma tarefa, pedido ou chamado), ele envia os dados para esta **API em Node.js**. O trabalho deste serviço é receber essas requisições com rapidez, validar os dados e gravá-los de forma estruturada e segura em um banco de dados na nuvem (**Google Cloud Firestore**). Em seguida, outro serviço independente (escrito em **Python**) consome esses mesmos dados gravados para gerar relatórios gerenciais em tempo real.

---

## 🏗️ Arquitetura da Solução

O sistema foi desenhado de forma desacoplada para separar responsabilidades entre escrita (Node.js) e leitura/processamento analítico (Python), compartilhando a mesma base NoSQL na nuvem do Google:

```text
[ Cliente / Sistema Externo ]
         │
         ▼  (Envia nova tarefa: POST /tarefas ou GET /criar-teste)
[ API Gateway - Node.js / Express ]  ──► Hospedado no Render (CI/CD via GitHub)
         │
         ▼  (Grava no banco via Service Account / Variável de Ambiente)
[ Google Cloud Firestore (NoSQL) ]
         ▲
         │  (Lê os registros e gera relatórios)
[ Microsserviço de Relatórios - Python ]
```

---

## 🛠️ Tecnologias e Ferramentas Utilizadas

* **Runtime & Framework:** Node.js + Express.js
* **Banco de Dados em Nuvem:** Google Cloud Firestore (Modo Nativo via Firebase Admin SDK)
* **Hospedagem & PaaS:** Render (Buildpacks nativos sem sobrecarga de contêineres locais)
* **CI/CD & Versionamento:** GitHub (Deploy contínuo automático a cada `git push` na branch `main`)
* **Segurança:** IAM / Service Accounts do Google Cloud e injeção de segredos via Variáveis de Ambiente (`FIREBASE_CREDENTIALS`)

---

## 📋 Etapas de Construção e Implantação

1. **Provisionamento da Infraestrutura Cloud:** Criação do projeto no Google Cloud Platform (GCP), vinculação ao ecossistema Firebase no plano gratuito (*Spark*) e ativação do banco de dados **Cloud Firestore** na região `us-central1`.
2. **Gestão de Identidade e Acesso (IAM):** Geração de uma chave privada de *Service Account* com escopo restrito para permitir que a aplicação externa autentique no Firestore sem expor credenciais no código-fonte.
3. **Desenvolvimento da API REST:** Implementação das rotas de monitoramento (`/`), criação via payload JSON (`POST /tarefas`) e endpoint de validação rápida (`GET /criar-teste`).
4. **Pipeline de Entrega Contínua (CI/CD):** Conexão direta do repositório GitHub ao Render, configurando o build automático e a injeção segura do JSON da *Service Account* nas variáveis de ambiente do servidor.

---

## 🧩 Desafios Técnicos e Problemas Resolvidos

* **Otimização de Custos e FinOps (Zero Cost Architecture):** Inicialmente projetado para o Google Cloud Run + Cloud Storage, o provisionamento exigia validação financeira incompatível com cartões pré-pagos/débito no Brasil. A arquitetura foi adaptada para manter o banco de dados oficial no **Google Cloud Firestore** (dentro da cota gratuita permanente) e desacoplar a camada de computação para o **Render**, garantindo custo zero sem perda de escalabilidade.
* **Segurança de Credenciais em Repositório Público:** Para evitar o vazamento da chave privada `.json` do Google Cloud no GitHub, a autenticação do `firebase-admin` foi configurada para realizar o *parse* dinâmico de uma string JSON armazenada exclusivamente nas variáveis de ambiente do ambiente de produção (`process.env.FIREBASE_CREDENTIALS`).
* **Padronização de Portas em Ambientes Cloud:** Configuração dinâmica da porta de escuta (`process.env.PORT || 8080`) para garantir compatibilidade com o roteamento reverso do provedor de nuvem.

---

## 🔌 Endpoints Disponíveis

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/` | Verifica o status da API e confirma a conexão com o Firestore. |
| `GET` | `/criar-teste` | Insere um registro de teste diretamente no Firestore via navegador. |
| `POST` | `/tarefas` | Cria um novo documento na coleção `tarefas` recebendo `{ "titulo": "...", "descricao": "..." }`. |

---

## 🔗 Repositório Complementar (Leitura & Relatórios)
* **Microsserviço Python:** Acesse o repositório `api-python-processamento` para visualizar o serviço responsável pela consulta e consolidação dos dados gravados por esta API.
