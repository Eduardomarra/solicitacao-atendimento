# 📱 Solicitação Web - Frontend

## 📋 Sobre o Projeto

Sistema de gerenciamento de solicitações com três perfis de acesso:

- **ADMIN**: Controle total do sistema (criar usuários, gerenciar cobertura de analistas, analisar e decidir solicitações)
- **ANALYST**: Analisa solicitações apenas das UFs sob sua responsabilidade
- **CLIENT**: Cria e gerencia suas próprias solicitações
---
## 🚀 Tecnologias Utilizadas

| Tecnologia | Versão | Descrição |
|------------|--------|-----------|
| **Angular** | 19+ | Framework principal |
| **TypeScript** | 5.0+ | Linguagem de programação |
| **Angular Material** | 17+ | Componentes UI |
| **RxJS** | 7.8+ | Programação reativa |
| **TailwindCSS** | 3.0+ | Estilização |
| **ngx-toastr** | 16.0+ | Notificações |
| **JWT** | - | Autenticação stateless |
---
## 📁 Estrutura do Projeto
````bash
src/
├── app/
│ ├── core/
│ │ ├── guards/ # Guards de autenticação
│ │ ├── interceptors/ # Interceptors HTTP (JWT, erro, loading)
│ │ ├── models/ # Interfaces/Models
│ │ └── services/ # Serviços
│ │ ├── admin.service.ts
│ │ ├── auth.service.ts
│ │ ├── cep.service.ts
│ │ ├── solicitation.service.ts
│ │ └── user.service.ts
│ │
│ ├── features/
│ │ ├── admin/ # Módulo ADMIN
│ │ │ ├── admin-dashboard/
│ │ │ ├── admin-solicitation-form/
│ │ │ ├── coverage-management/
│ │ │ ├── solicitation-analysis/
│ │ │ ├── solicitation-detail/
│ │ │ ├── solicitation-list/
│ │ │ ├── user-form/
│ │ │ └── user-management/
│ │ │
│ │ ├── analyst/ # Módulo ANALYST
│ │ │ ├── analyst-dashboard/
│ │ │ ├── analyst-solicitation-detail/
│ │ │ └── analyst-solicitation-list/
│ │ │
│ │ └── client/ # Módulo CLIENT
│ │ ├── client-dashboard/
│ │ ├── solicitation-detail/
│ │ └── solicitation-form/
│ │
│ ├── shared/
│ │ ├── components/ # Componentes compartilhados
│ │ │ ├── header/
│ │ │ └── loading/
│ │ └── material.module.ts # Módulo Material
│ │
│ ├── app.component.ts
│ ├── app.config.ts
│ └── app.routes.ts
│
├── assets/ # Imagens, ícones
├── environments/ # Configurações de ambiente
│ ├── environment.ts # Ambiente de desenvolvimento
│ └── environment.prod.ts # Ambiente de produção
│
├── index.html
├── styles.scss
└── angular.json
````
---

# 🔐 Autenticação e Perfis

## Fluxo de Autenticação

1. **Login**: POST `/auth/login`
2. **Armazenamento**: Token JWT armazenado no localStorage
3. **Interceptador**: Adiciona token automaticamente nas requisições
4. **Logout**: Remove token e redireciona para login

## Perfis e Permissões

| Perfil | Rotas | Funcionalidades |
|--------|-------|-----------------|
| **ADMIN** | `/admin/**` | Dashboard, usuários, cobertura, todas as solicitações, análise completa |
| **ANALYST** | `/analyst/**` | Lista e analisa solicitações apenas das UFs cobertas |
| **CLIENT** | `/client/**` | Cria, edita, envia e acompanha suas próprias solicitações |
---
# 📦 Funcionalidades

## ADMIN

- ✅ Dashboard com estatísticas
- ✅ Gerenciar usuários (CRUD)
- ✅ Configurar cobertura de analistas por UF
- ✅ Listar todas as solicitações com filtros
- ✅ Criar solicitação para qualquer cliente
- ✅ Editar qualquer solicitação
- ✅ Iniciar análise
- ✅ Aprovar/Rejeitar solicitações
- ✅ Solicitar revisão ao cliente
- ✅ Excluir solicitações

## ANALYST

- ✅ Dashboard com estatísticas filtradas por UF
- ✅ Listar solicitações das UFs cobertas
- ✅ Visualizar detalhes da solicitação
- ✅ Iniciar análise
- ✅ Aprovar/Rejeitar solicitações

## CLIENT

- ✅ Dashboard com minhas solicitações
- ✅ Criar nova solicitação (3 steps)
- ✅ Editar solicitação (rascunho)
- ✅ Enviar para análise
- ✅ Visualizar detalhes
- ✅ Excluir solicitação (rascunho)
---
# 🚀 Como Executar

## Pré-requisitos

```` bash
Node.js 18+
NPM 9+ ou Yarn 1.22+
````

## Clone o repositório
git clone https://github.com/eduardomarra/solicitacao-web.git

## Entre no diretório
cd solicitacao-web

## Instale as dependências
npm install

## Iniciar servidor de desenvolvimento
### ng serve
Acessar em: http://localhost:4200

---
#  🌍 Variáveis de Ambiente
## environment.ts (Desenvolvimento)

```` bash
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  title: 'Solicitação Web - Dev'
};
````
---

# 🔧 Scripts Disponíveis

## Desenvolvimento
npm start              # ng serve

## Build
npm run build          # ng build
npm run build:prod     # ng build --prod

## Testes
npm test               # ng test
npm run test:ci        # ng test --watch=false --browsers=ChromeHeadless

## Lint
npm run lint           # ng lint

## Format
npm run format         # prettier --write src/

## Servidor de produção local
npm run serve          # ng serve

---

# 📋 Estrutura de Rotas

```` bash
// Rotas Públicas
/auth/login          # Login
/auth/register       # Registro (CLIENT)

// Rotas ADMIN
/admin               # Dashboard ADMIN
/admin/users         # Gerenciar usuários
/admin/coverage      # Cobertura de analistas
/admin/solicitations # Lista todas as solicitações
/admin/solicitations/new  # Criar solicitação
/admin/solicitations/:id  # Detalhes da solicitação
/admin/solicitations/edit/:id # Editar solicitação

// Rotas ANALYST
/analyst             # Dashboard ANALYST
/analyst/solicitations # Lista solicitações por UF
/analyst/solicitations/:id # Detalhes da solicitação

// Rotas CLIENT
/client              # Dashboard CLIENT
/client/new          # Criar nova solicitação
/client/new/:id      # Editar solicitação
/client/solicitation/:id # Detalhes da solicitação
````

---

# 🎨 Estilização

## Tema Principal
Cores Primárias: #1a1a2e, #16213e, #0f3460

Cores Secundárias: #667eea, #764ba2

Fonte: Inter, Roboto, sans-serif

## Componentes Customizados
app-admin-header: Header específico para ADMIN

app-client-header: Header específico para CLIENT

app-analyst-header: Header específico para ANALYST

app-loading: Spinner de loading global

---

# 📊 Fluxo de Solicitação

```` bash
1. CLIENT cria solicitação (DRAFT)
   ↓
2. CLIENT edita (Step 1, 2, 3)
   ↓
3. CLIENT envia para análise (SUBMITTED)
   ↓
4. ADMIN/ANALYST inicia análise (IN_REVIEW)
   ↓
5. ADMIN/ANALYST aprova/rejeita (APPROVED/REJECTED)
   ↓
6. (Opcional) ADMIN solicita revisão (volta para DRAFT)
````
--- 

# 🔍 Principais Serviços

## AdminService
```` bash
getDashboardStats()           # Estatísticas do dashboard
getAllSolicitations()         # Lista todas as solicitações
createSolicitation()          # Criar solicitação (ADMIN)
updateSolicitation()          # Editar solicitação (ADMIN)
deleteSolicitation()          # Excluir solicitação (ADMIN)
startAnalysis()               # Iniciar análise
decideSolicitation()          # Aprovar/Rejeitar
requestRevision()             # Solicitar revisão
submitSolicitation()          # Enviar para análise (ADMIN)
````
## SolicitationService
````bash
create()                      # Criar solicitação (CLIENT)
getMySolicitations()          # Listar minhas solicitações
findById()                    # Buscar solicitação por ID
saveStep1()                   # Salvar Step 1
saveStep2()                   # Salvar Step 2
saveStep3()                   # Salvar Step 3
submit()                      # Enviar para análise (CLIENT)
deleteSolicitation()          # Excluir solicitação (CLIENT)
````
## UserService
````bash
login()                       # Login
register()                    # Registro (CLIENT)
getUsers()                    # Listar usuários (ADMIN)
getUser()                     # Buscar usuário (ADMIN)
updateUser()                  # Atualizar usuário (ADMIN)
deleteUser()                  # Excluir usuário (ADMIN)
getAnalystCoverage()          # Buscar cobertura do analista
updateAnalystCoverage()       # Atualizar cobertura (ADMIN)
````
---

# 🤝 Contribuição
1- Fork o projeto\
2- Crie uma branch para sua feature (git checkout -b feature/nova-feature)\
3- Commit suas alterações (git commit -m 'Adiciona nova feature')\
4- Push para a branch (git push origin feature/nova-feature)\
5- Abra um Pull

# 📄 Licença
Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.

# 👨‍💻 Autores
Eduardo Marra - Desenvolvedor FullStack Java/Spring e Angular

# 📞 Contato
Email: eduardomarra@gmail.com\
GitHub: https://github.com/eduardomarra
