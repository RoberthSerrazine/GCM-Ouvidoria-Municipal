# 🏛️ CGM — Cadastro Geral de Munícipes e Ouvidoria Municipal

**Sistema de gestão de cadastros, manifestações e atendimentos municipais.**

O CGM é um sistema desenvolvido com a proposta de centralizar informações de munícipes e organizar os processos de atendimento da Ouvidoria Municipal.

A plataforma busca integrar cadastro de cidadãos, abertura de solicitações, gerenciamento de protocolos e encaminhamento de demandas entre diferentes secretarias municipais, proporcionando maior organização, rastreabilidade e eficiência nos atendimentos.

O projeto utiliza conceitos de Engenharia de Software, desenvolvimento web, gerenciamento de bancos de dados e controle de acesso, com evolução incremental de funcionalidades.

---

## 🎯 Objetivos do projeto

- Centralizar informações cadastrais dos munícipes.
- Disponibilizar um identificador único para cada cidadão.
- Organizar manifestações, solicitações e atendimentos.
- Gerenciar protocolos e tickets de atendimento.
- Encaminhar demandas às secretarias responsáveis.
- Controlar prioridades e etapas de atendimento.
- Manter o histórico de movimentações e alterações.
- Disponibilizar indicadores para acompanhamento da gestão.
- Preparar a estrutura para futuras integrações e recursos de Inteligência Artificial.

---

## 🚀 Funcionalidades implementadas no protótipo

### 🔐 Autenticação e controle de acesso

- Autenticação de usuários.
- Identificação do usuário autenticado.
- Controle inicial de perfis de acesso.
- Gerenciamento de sessão durante a utilização do sistema.

### 👥 Cadastro Geral de Munícipes

- Cadastro e consulta de munícipes.
- Geração de identificador CGM.
- Organização de informações cadastrais.
- Registro de dados de contato.
- Organização de informações de endereço.
- Associação de munícipes aos atendimentos.

### 🎫 Gestão de protocolos e atendimentos

- Abertura de novos atendimentos.
- Geração automática de protocolos.
- Associação de solicitações aos respectivos munícipes.
- Registro de assuntos e descrições.
- Encaminhamento para secretarias responsáveis.
- Organização por equipes.
- Definição de prioridades.
- Acompanhamento do status dos atendimentos.
- Registro e acompanhamento de prazos (SLA).
- Histórico de movimentações dos protocolos.

### 📊 Dashboard e indicadores

- Visão geral dos atendimentos.
- Indicadores de protocolos por situação.
- Visualização de atendimentos recentes.
- Organização de informações para acompanhamento administrativo.

---

## 🏗️ Arquitetura e tecnologias

O protótipo utiliza uma arquitetura organizada em três camadas principais, separando a interface de usuário, a lógica de aplicação e a persistência dos dados.

```text
┌─────────────────────────────┐
│          FRONTEND           │
│                             │
│      HTML / CSS / JS        │
└──────────────┬──────────────┘
               │
               │ Comunicação HTTP / API
               ▼
┌─────────────────────────────┐
│           BACKEND           │
│                             │
│           Python            │
│                             │
│   Regras de negócio e       │
│   processamento de dados    │
└──────────────┬──────────────┘
               │
               │ Persistência
               ▼
┌─────────────────────────────┐
│        BANCO DE DADOS       │
│                             │
│            SQLite           │
└─────────────────────────────┘
```

### Tecnologias utilizadas

- **Python:** desenvolvimento da lógica de aplicação.
- **HTML5:** estruturação das interfaces.
- **CSS3:** estilização e apresentação visual.
- **JavaScript:** interatividade e funcionalidades da interface.
- **SQLite:** armazenamento e gerenciamento de dados.
- **HTTP / APIs:** comunicação entre as camadas da aplicação.

---

## 🔒 Segurança e privacidade

A segurança e a proteção das informações são aspectos importantes para um sistema de gestão municipal.

O projeto contempla conceitos de:

- Autenticação de usuários.
- Controle de permissões.
- Organização de acessos por perfil.
- Proteção de informações cadastrais.
- Rastreabilidade das movimentações dos atendimentos.

A publicação deste repositório deve utilizar exclusivamente código e materiais autorizados para divulgação, sem dados pessoais ou informações internas da administração municipal.

---

## 🔮 Evolução e possibilidades futuras

O projeto possui possibilidades de expansão, incluindo:

- 🔐 Aprimoramento da autenticação e dos mecanismos de segurança.
- 📱 Evolução para uma experiência mobile e PWA.
- 📄 Geração de documentos e comprovantes de protocolo.
- 🔎 Consulta e acompanhamento de solicitações.
- 📅 Módulo de agendamentos.
- 📈 Ampliação dos dashboards e indicadores gerenciais.
- 🤖 Inteligência Artificial para classificação e encaminhamento de manifestações.
- ⭐ Avaliação da qualidade dos atendimentos.
- 🔔 Notificações e alertas de prazos.

---

## 👨‍💻 Desenvolvimento

Projeto desenvolvido no contexto de experiência prática em Engenharia de Software, envolvendo análise de requisitos, desenvolvimento web, modelagem de dados, implementação de funcionalidades e evolução de sistemas.

**Desenvolvimento:** Roberth Serrazine

**Área:** Engenharia de Software | Desenvolvimento Web | Sistemas de Informação

---

*Tecnologia aplicada à gestão pública, organização de informações e melhoria dos serviços ao cidadão.*
