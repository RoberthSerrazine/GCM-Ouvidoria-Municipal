-- =========================================================
-- OUVIDORIA MUNICIPAL
-- ESTRUTURA DO BANCO DE DADOS
-- =========================================================


-- =========================================================
-- USUÁRIOS
-- =========================================================

CREATE TABLE IF NOT EXISTS users (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    username TEXT NOT NULL UNIQUE,

    password TEXT NOT NULL,

    name TEXT NOT NULL,

    role TEXT NOT NULL

);


-- =========================================================
-- MUNÍCIPES / CGM
-- =========================================================

CREATE TABLE IF NOT EXISTS municipes (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    cgm TEXT NOT NULL UNIQUE,

    cpf TEXT NOT NULL,

    nascimento TEXT NOT NULL,

    nome TEXT NOT NULL,

    telefone TEXT,

    email TEXT,

    endereco TEXT,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(cpf, nascimento)

);


-- =========================================================
-- TICKETS
-- =========================================================

CREATE TABLE IF NOT EXISTS tickets (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    protocolo TEXT NOT NULL UNIQUE,

    municipe_id INTEGER,

    municipe TEXT NOT NULL,

    cpf TEXT,

    assunto TEXT NOT NULL,

    descricao TEXT NOT NULL,

    categoria TEXT,

    secretaria TEXT NOT NULL,

    equipe TEXT,

    prioridade TEXT NOT NULL,

    status TEXT NOT NULL,

    sla TEXT,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (municipe_id)
        REFERENCES municipes(id)

);


-- =========================================================
-- HISTÓRICO DOS TICKETS
-- =========================================================

CREATE TABLE IF NOT EXISTS ticket_history (

    id INTEGER PRIMARY KEY AUTOINCREMENT,

    ticket_id INTEGER NOT NULL,

    status TEXT NOT NULL,

    observacao TEXT,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (ticket_id)
        REFERENCES tickets(id)

);