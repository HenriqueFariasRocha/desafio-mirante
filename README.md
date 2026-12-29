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

## Como executar

> As instruções completas de build e execução (local e via Docker) serão adicionadas
> conforme as etapas do desafio forem implementadas.

### Backend (local)
```bash
cd backend
./mvnw spring-boot:run
```
Swagger UI: http://localhost:8080/swagger-ui.html

Para gerar apenas a imagem do backend:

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
```bash
docker compose up --build
```

## Status do desenvolvimento

Este projeto está sendo construído de forma incremental, com commits atômicos
representando cada etapa do desafio (API, banco de dados, testes, frontend,
dockerização). Veja o histórico de commits para acompanhar a evolução.
