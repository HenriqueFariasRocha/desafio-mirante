# Sistema de Gestão de Eventos

Aplicação full-stack para cadastro, listagem, edição e exclusão (soft delete) de Eventos.

Desenvolvida como desafio técnico para Empresa Mirante, utilizando:

- **Backend:** Java 21 + Spring Boot 3 (Controller, Service, Repository, JPA, Bean Validation, Flyway, Springdoc OpenAPI)
- **Frontend:** Angular (CLI >= 12), Angular Material, Reactive Forms
- **Banco de Dados:** PostgreSQL
- **Infraestrutura:** Docker, Docker Compose
- **Versionamento:** Git (branches por feature, commits atômicos)

## Estrutura do repositório

```
desafio-mirante/
├── backend/   # API REST em Spring Boot
├── frontend/  # SPA em Angular
├── docker-compose.yml
├── .env.example
└── README.md
```

## Domínio: Evento

| Campo       | Tipo                | Regras                                   |
|-------------|---------------------|-------------------------------------------|
| id          | Long (auto-increment)| gerado pelo banco                         |
| titulo      | String               | obrigatório, até 100 caracteres           |
| descricao   | String               | opcional, até 1000 caracteres             |
| dataHora    | LocalDateTime        | obrigatório, deve ser presente ou futura  |
| local       | String               | obrigatório, até 200 caracteres           |
| deleted     | boolean              | soft delete, default 'false'              |
| createdAt   | LocalDateTime        | preenchido automaticamente                |
| updatedAt   | LocalDateTime        | atualizado automaticamente                |

No formulário, a data e hora do evento são informadas até os minutos. Ao salvar
um evento com segundos já existentes, o formulário os descarta. O PostgreSQL
armazena a data como timestamp, Caso queira exibir no formato brasileiro, pode utilizar o select abaixo, no banco de dados:

```sql
SELECT to_char(data_hora, 'DD-MM-YYYY HH24:MI') AS data_hora
FROM eventos;
```
## Endpoints da API

A API utiliza o endereço base '/api/events':

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | '/api/events?page=0&size=10' | Lista eventos com paginação |
| GET | '/api/events/{id}' | Consulta um evento |
| POST | '/api/events' | Cadastra um evento |
| PUT | '/api/events/{id}' | Atualiza um evento |
| DELETE | '/api/events/{id}' | Exclui logicamente um evento |

A documentação interativa está disponível no Swagger após iniciar o backend:
http://localhost:8080/swagger-ui.html

## Como executar

> As instruções completas de build e execução (local e via Docker) serão adicionadas
> conforme as etapas do desafio forem implementadas.

### Backend (local)
```bash
cd backend
./mvnw spring-boot:run
```
Swagger UI: http://localhost:8080/swagger-ui.html

Para gerar apenas a imagem do backend, a partir da raiz do projeto:

```bash
docker build -t eventos-api ./backend
```

O container precisa de um PostgreSQL acessível. As variáveis `DB_HOST`, `DB_PORT`,
`DB_NAME`, `DB_USER` e `DB_PASSWORD` configuram a conexão com o banco.

### Frontend (local)
```bash
cd frontend
npm install
npm start
```
Aplicação: http://localhost:4200

Em desenvolvimento, as requisições para `/api` são encaminhadas para o backend
em `http://localhost:8080` pelo proxy do Angular.

Para gerar apenas a imagem do frontend, a partir da raiz do projeto:

```bash
docker build -t eventos-frontend ./frontend
```

O Nginx da imagem encaminha `/api/` para o serviço `backend` na porta 8080.
Para que a API funcione, os containers precisam estar na mesma rede Docker e
o backend precisa ser acessível pelo nome `backend`.

### Via Docker Compose

É necessário ter Docker e Docker Compose instalados. Na raiz do projeto:

```bash
cp .env.example .env
docker compose up --build
```

O arquivo `.env` contém credenciais de exemplo para uso local; altere a senha
antes de iniciar. Ele não deve ser enviado ao repositório.

- Aplicação: http://localhost:4200
- API: http://localhost:8080/api/events
- Swagger: http://localhost:8080/swagger-ui.html

As portas externas podem ser alteradas no `.env` por `FRONTEND_PORT` e
`BACKEND_PORT`. O backend aguarda o banco ficar disponível antes de iniciar;
após a subida dos containers, aguarde também a inicialização da API.

Os dados do PostgreSQL ficam no volume `dados_postgres` e permanecem ao parar
os containers. Para encerrar, use `docker compose down`. A senha, o usuário e
o nome do banco são aplicados na inicialização de um volume novo; alterar o
`.env` posteriormente não atualiza as credenciais do banco já existente.

### Conexão com o DBeaver

Por padrão, o PostgreSQL fica acessível apenas entre os containers.
Para acessá-lo localmente pelo DBeaver, crie na raiz do projeto o arquivo
'docker-compose.override.yml':

```yaml
services:
  db:
    ports:
      - "127.0.0.1:5433:5432"
```

Se o arquivo já existir, acrescente essa configuração sem apagar seu conteúdo.
Em seguida, aplique a configuração:

```bash
docker compose up -d
```

No DBeaver, crie uma conexão PostgreSQL com:

- Host: `localhost`
- Porta: `5433`
- Banco: valor de `DB_NAME` no `.env`
- Usuário: valor de `DB_USER` no `.env`
- Senha: valor de `DB_PASSWORD` usado na primeira criação do banco

O arquivo `docker-compose.override.yml` é local e não é versionado.

## Testes

### Backend

É necessário ter o Java 21 instalado. Na raiz do projeto:

```bash
cd backend
./mvnw test
```

Os testes incluem testes unitários do serviço e testes de integração da API
com banco H2 em memória.

### Frontend

Com Node.js e as dependências instaladas:

```bash
cd frontend
npm test
```

Os testes do Angular usam Karma e precisam de um navegador Chrome ou Chromium
disponível no ambiente em que o comando é executado.

## Status do desenvolvimento

Este projeto está sendo construído de forma incremental, com commits atômicos
representando cada etapa do desafio (API, banco de dados, testes, frontend,
dockerização). Veja o histórico de commits para acompanhar a evolução.
