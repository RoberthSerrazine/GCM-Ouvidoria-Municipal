# GCM — Ouvidoria Municipal

Sistema Municipal de Cadastro Geral de Munícipes e Ouvidoria.

## 📋 Sobre o projeto

O GCM — Ouvidoria Municipal é um protótipo de sistema voltado à centralização e organização das informações relacionadas aos munícipes e aos atendimentos realizados pela Ouvidoria Municipal.

A proposta é disponibilizar uma estrutura integrada para cadastro de munícipes, abertura e acompanhamento de tickets, encaminhamento para secretarias e controle do ciclo de atendimento.

O projeto encontra-se em desenvolvimento e está sendo construído de forma incremental, com foco inicial na criação da base funcional do sistema.

---

## 🎯 Objetivos

- Centralizar informações dos munícipes.
- Permitir a identificação dos munícipes por meio do CGM.
- Organizar solicitações e manifestações da população.
- Registrar atendimentos por meio de tickets.
- Encaminhar solicitações para as secretarias responsáveis.
- Controlar prioridades e status dos atendimentos.
- Registrar o histórico de alterações dos tickets.
- Disponibilizar informações para acompanhamento por meio de um dashboard.
- Criar uma base preparada para futuras integrações e funcionalidades de inteligência artificial.

---

## 🚧 Funcionalidades atuais

### 🔐 Autenticação

- Login de usuários.
- Identificação do usuário autenticado.
- Controle inicial de perfil.
- Sessão do usuário durante a utilização do sistema.

### 👤 Cadastro Geral de Munícipes

- Cadastro de munícipes.
- Geração de identificador CGM.
- Registro de CPF.
- Registro de data de nascimento.
- Nome.
- Telefone.
- E-mail.
- Endereço.
- Consulta de munícipes.

### 🎫 Tickets / Atendimentos

- Criação de tickets.
- Geração automática de protocolo.
- Associação do ticket ao munícipe.
- Registro de assunto e descrição.
- Definição da secretaria responsável.
- Definição da equipe.
- Definição da prioridade.
- Controle do status do atendimento.
- Cálculo/registro de SLA.
- Registro do histórico de alterações.

### 📊 Dashboard

- Visualização de atendimentos.
- Quantidade de tickets por situação.
- Atendimentos recentes.
- Indicadores gerais do sistema.

---

## 🏗️ Arquitetura atual

O protótipo utiliza uma arquitetura simples composta por frontend, backend e banco de dados.

```text
┌─────────────────────────┐
│        Frontend         │
│    HTML / CSS / JS      │
└────────────┬────────────┘
             │
             │ HTTP / API
             ▼
┌─────────────────────────┐
│         Backend         │
│         Python          │
└────────────┬────────────┘
             │
             │ SQLite
             ▼
┌─────────────────────────┐
│      Banco de Dados     │
│         SQLite          │
└─────────────────────────┘
