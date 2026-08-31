# server.py

import sqlite3
import secrets
from pathlib import Path

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
import json


# =========================================================
# CONFIGURAÇÃO
# =========================================================

BASE_DIR = Path(__file__).resolve().parent

FRONTEND_DIR = BASE_DIR

DATA_DIR = BASE_DIR / "data"

DATABASE = DATA_DIR / "ouvidoria.db"

HOST = "0.0.0.0"
PORT = 8000


# =========================================================
# BANCO DE DADOS
# =========================================================

def get_connection():

    DATA_DIR.mkdir(exist_ok=True)

    connection = sqlite3.connect(DATABASE)

    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():

    connection = get_connection()

    cursor = connection.cursor()


    # -----------------------------------------------------
    # USUÁRIOS
    # -----------------------------------------------------

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            username TEXT NOT NULL UNIQUE,

            password TEXT NOT NULL,

            name TEXT NOT NULL,

            role TEXT NOT NULL

        )
    """)


    # -----------------------------------------------------
    # MUNÍCIPES
    # -----------------------------------------------------

    cursor.execute("""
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

        )
    """)


    # -----------------------------------------------------
    # TICKETS
    # -----------------------------------------------------

    cursor.execute("""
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

        )
    """)


    # -----------------------------------------------------
    # HISTÓRICO DOS TICKETS
    # -----------------------------------------------------

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS ticket_history (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            ticket_id INTEGER NOT NULL,

            status TEXT NOT NULL,

            observacao TEXT,

            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (ticket_id)
                REFERENCES tickets(id)

        )
    """)


    # -----------------------------------------------------
    # USUÁRIO DE TESTE
    # -----------------------------------------------------

    existing_user = cursor.execute(
        """
        SELECT id
        FROM users
        WHERE username = ?
        """,
        ("roberth",)
    ).fetchone()


    if existing_user is None:

        cursor.execute(
            """
            INSERT INTO users
            (
                username,
                password,
                name,
                role
            )
            VALUES (?, ?, ?, ?)
            """,
            (
                "roberth",
                "123456",
                "Roberth",
                "Administrador"
            )
        )


    connection.commit()

    connection.close()


# =========================================================
# UTILITÁRIOS
# =========================================================

def generate_cgm():

    while True:

        cgm = "CGM-" + secrets.token_hex(4).upper()

        connection = get_connection()

        exists = connection.execute(
            """
            SELECT id
            FROM municipes
            WHERE cgm = ?
            """,
            (cgm,)
        ).fetchone()

        connection.close()


        if exists is None:

            return cgm


def generate_protocol():

    connection = get_connection()

    result = connection.execute(
        """
        SELECT COUNT(*) AS total
        FROM tickets
        """
    ).fetchone()

    connection.close()


    number = result["total"] + 1

    return f"OUV-2026-{number:06d}"


def calculate_sla(priority):

    sla = {

        "Urgente": "6 horas",

        "Alta": "12 horas",

        "Normal": "24 horas",

        "Baixa": "48 horas"

    }

    return sla.get(priority, "24 horas")


def read_json(handler):

    try:

        content_length = int(
            handler.headers.get(
                "Content-Length",
                0
            )
        )

        body = handler.rfile.read(
            content_length
        )

        if not body:

            return {}

        return json.loads(
            body.decode("utf-8")
        )

    except Exception:

        return {}


def send_json(handler, status, data):

    response = json.dumps(
        data,
        ensure_ascii=False
    ).encode("utf-8")


    handler.send_response(status)

    handler.send_header(
        "Content-Type",
        "application/json; charset=utf-8"
    )

    handler.send_header(
        "Access-Control-Allow-Origin",
        "*"
    )

    handler.send_header(
        "Access-Control-Allow-Headers",
        "Content-Type"
    )

    handler.send_header(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, OPTIONS"
    )

    handler.send_header(
        "Content-Length",
        str(len(response))
    )

    handler.end_headers()

    handler.wfile.write(response)


def send_file(handler, file_path):

    if not file_path.exists():

        send_json(
            handler,
            404,
            {
                "error": "Arquivo não encontrado."
            }
        )

        return


    extension = file_path.suffix.lower()


    content_types = {

        ".html": "text/html; charset=utf-8",

        ".css": "text/css; charset=utf-8",

        ".js": "application/javascript; charset=utf-8",

        ".json": "application/json; charset=utf-8"

    }


    content_type = content_types.get(
        extension,
        "text/plain; charset=utf-8"
    )


    content = file_path.read_bytes()


    handler.send_response(200)

    handler.send_header(
        "Content-Type",
        content_type
    )

    handler.send_header(
        "Content-Length",
        str(len(content))
    )

    handler.end_headers()

    handler.wfile.write(content)


# =========================================================
# SERVIDOR
# =========================================================

class RequestHandler(BaseHTTPRequestHandler):


    def log_message(self, format, *args):

        print(
            f"[SERVER] {self.address_string()} - {format % args}"
        )


    # -----------------------------------------------------
    # OPTIONS
    # -----------------------------------------------------

    def do_OPTIONS(self):

        self.send_response(204)

        self.send_header(
            "Access-Control-Allow-Origin",
            "*"
        )

        self.send_header(
            "Access-Control-Allow-Headers",
            "Content-Type"
        )

        self.send_header(
            "Access-Control-Allow-Methods",
            "GET, POST, PUT, OPTIONS"
        )

        self.end_headers()


    # -----------------------------------------------------
    # GET
    # -----------------------------------------------------

    def do_GET(self):

        parsed_url = urlparse(
            self.path
        )

        path = parsed_url.path


        # -----------------------------------------------
        # HEALTH CHECK
        # -----------------------------------------------

        if path == "/api/health":

            send_json(
                self,
                200,
                {
                    "status": "ok",
                    "backend": "online",
                    "database": "SQLite"
                }
            )

            return


        # -----------------------------------------------
        # LISTAR TICKETS
        # -----------------------------------------------

        if path == "/api/tickets":

            self.get_tickets()

            return


        # -----------------------------------------------
        # CONSULTAR MUNÍCIPE
        # -----------------------------------------------

        if path == "/api/municipes":

            self.get_citizen(
                parsed_url
            )

            return


        # -----------------------------------------------
        # FRONTEND
        # -----------------------------------------------

        if path == "/":

            send_file(
                self,
                FRONTEND_DIR / "index.html"
            )

            return


        file_path = (
            FRONTEND_DIR /
            path.lstrip("/")
        )


        send_file(
            self,
            file_path
        )


    # -----------------------------------------------------
    # POST
    # -----------------------------------------------------

    def do_POST(self):

        parsed_url = urlparse(
            self.path
        )

        path = parsed_url.path


        # -----------------------------------------------
        # LOGIN
        # -----------------------------------------------

        if path == "/api/login":

            self.login()

            return


        # -----------------------------------------------
        # LOGOUT
        # -----------------------------------------------

        if path == "/api/logout":

            send_json(
                self,
                200,
                {
                    "success": True
                }
            )

            return


        # -----------------------------------------------
        # CRIAR MUNÍCIPE
        # -----------------------------------------------

        if path == "/api/municipes":

            self.create_citizen()

            return


        # -----------------------------------------------
        # CRIAR TICKET
        # -----------------------------------------------

        if path == "/api/tickets":

            self.create_ticket()

            return


        send_json(
            self,
            404,
            {
                "error": "Endpoint não encontrado."
            }
        )


    # =====================================================
    # LOGIN
    # =====================================================

    def login(self):

        data = read_json(self)


        username = data.get(
            "username",
            ""
        ).strip()


        password = data.get(
            "password",
            ""
        )


        if not username or not password:

            send_json(
                self,
                400,
                {
                    "error":
                        "Usuário e senha são obrigatórios."
                }
            )

            return


        connection = get_connection()


        user = connection.execute(
            """
            SELECT
                id,
                username,
                name,
                role
            FROM users
            WHERE username = ?
            AND password = ?
            """,
            (
                username,
                password
            )
        ).fetchone()


        connection.close()


        if user is None:

            send_json(
                self,
                401,
                {
                    "error":
                        "Usuário ou senha inválidos."
                }
            )

            return


        send_json(
            self,
            200,
            {
                "success": True,

                "user": dict(user)
            }
        )


    # =====================================================
    # LISTAR TICKETS
    # =====================================================

    def get_tickets(self):

        connection = get_connection()


        tickets = connection.execute(
            """
            SELECT *
            FROM tickets
            ORDER BY id DESC
            """
        ).fetchall()


        connection.close()


        send_json(
            self,
            200,
            [
                dict(ticket)
                for ticket in tickets
            ]
        )


    # =====================================================
    # CRIAR TICKET
    # =====================================================

    def create_ticket(self):

        data = read_json(self)


        municipe = data.get(
            "municipe",
            ""
        ).strip()


        cpf = data.get(
            "cpf",
            ""
        ).strip()


        assunto = data.get(
            "assunto",
            ""
        ).strip()


        descricao = data.get(
            "descricao",
            ""
        ).strip()


        categoria = data.get(
            "categoria",
            assunto
        ).strip()


        secretaria = data.get(
            "secretaria",
            "Ouvidoria Geral"
        ).strip()


        equipe = data.get(
            "equipe",
            "Atendimento"
        ).strip()


        prioridade = data.get(
            "prioridade",
            "Normal"
        ).strip()


        status = data.get(
            "status",
            "Pendente"
        ).strip()


        if not municipe:

            municipe = "Munícipe não identificado"


        if not assunto:

            send_json(
                self,
                400,
                {
                    "error":
                        "O assunto é obrigatório."
                }
            )

            return


        if not descricao:

            send_json(
                self,
                400,
                {
                    "error":
                        "A descrição é obrigatória."
                }
            )

            return


        protocolo = generate_protocol()


        sla = calculate_sla(
            prioridade
        )


        connection = get_connection()


        citizen_id = None


        if cpf:

            citizen = connection.execute(
                """
                SELECT id
                FROM municipes
                WHERE cpf = ?
                LIMIT 1
                """,
                (cpf,)
            ).fetchone()


            if citizen:

                citizen_id = citizen["id"]


        cursor = connection.cursor()


        cursor.execute(
            """
            INSERT INTO tickets
            (
                protocolo,
                municipe_id,
                municipe,
                cpf,
                assunto,
                descricao,
                categoria,
                secretaria,
                equipe,
                prioridade,
                status,
                sla
            )
            VALUES
            (
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?
            )
            """,
            (
                protocolo,
                citizen_id,
                municipe,
                cpf,
                assunto,
                descricao,
                categoria,
                secretaria,
                equipe,
                prioridade,
                status,
                sla
            )
        )


        ticket_id = cursor.lastrowid


        cursor.execute(
            """
            INSERT INTO ticket_history
            (
                ticket_id,
                status,
                observacao
            )
            VALUES
            (
                ?,
                ?,
                ?
            )
            """,
            (
                ticket_id,
                status,
                "Ticket criado."
            )
        )


        connection.commit()


        ticket = connection.execute(
            """
            SELECT *
            FROM tickets
            WHERE id = ?
            """,
            (ticket_id,)
        ).fetchone()


        connection.close()


        send_json(
            self,
            201,
            dict(ticket)
        )


    # =====================================================
    # CONSULTAR MUNÍCIPE
    # =====================================================

    def get_citizen(self, parsed_url):

        query = parse_qs(
            parsed_url.query
        )


        cpf = query.get(
            "cpf",
            [""]
        )[0].strip()


        nascimento = query.get(
            "nascimento",
            [""]
        )[0].strip()


        if not cpf or not nascimento:

            send_json(
                self,
                400,
                {
                    "error":
                        "CPF e nascimento são obrigatórios."
                }
            )

            return


        connection = get_connection()


        citizen = connection.execute(
            """
            SELECT *
            FROM municipes
            WHERE cpf = ?
            AND nascimento = ?
            """,
            (
                cpf,
                nascimento
            )
        ).fetchone()


        connection.close()


        if citizen is None:

            send_json(
                self,
                404,
                {
                    "found": False,

                    "message":
                        "Munícipe não encontrado."
                }
            )

            return


        send_json(
            self,
            200,
            dict(citizen)
        )


    # =====================================================
    # CRIAR MUNÍCIPE
    # =====================================================

    def create_citizen(self):

        data = read_json(self)


        cpf = data.get(
            "cpf",
            ""
        ).strip()


        nascimento = data.get(
            "nascimento",
            ""
        ).strip()


        nome = data.get(
            "nome",
            ""
        ).strip()


        telefone = data.get(
            "telefone",
            ""
        ).strip()


        email = data.get(
            "email",
            ""
        ).strip()


        endereco = data.get(
            "endereco",
            ""
        ).strip()


        if not cpf:

            send_json(
                self,
                400,
                {
                    "error":
                        "CPF é obrigatório."
                }
            )

            return


        if not nascimento:

            send_json(
                self,
                400,
                {
                    "error":
                        "Data de nascimento é obrigatória."
                }
            )

            return


        if not nome:

            send_json(
                self,
                400,
                {
                    "error":
                        "Nome é obrigatório."
                }
            )

            return


        connection = get_connection()


        existing = connection.execute(
            """
            SELECT *
            FROM municipes
            WHERE cpf = ?
            AND nascimento = ?
            """,
            (
                cpf,
                nascimento
            )
        ).fetchone()


        if existing:

            connection.close()


            send_json(
                self,
                409,
                {
                    "error":
                        "Este munícipe já está cadastrado.",

                    "citizen":
                        dict(existing)
                }
            )

            return


        cgm = generate_cgm()


        cursor = connection.cursor()


        cursor.execute(
            """
            INSERT INTO municipes
            (
                cgm,
                cpf,
                nascimento,
                nome,
                telefone,
                email,
                endereco
            )
            VALUES
            (
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?
            )
            """,
            (
                cgm,
                cpf,
                nascimento,
                nome,
                telefone,
                email,
                endereco
            )
        )


        citizen_id = cursor.lastrowid


        connection.commit()


        citizen = connection.execute(
            """
            SELECT *
            FROM municipes
            WHERE id = ?
            """,
            (citizen_id,)
        ).fetchone()


        connection.close()


        send_json(
            self,
            201,
            dict(citizen)
        )


# =========================================================
# INICIALIZAÇÃO
# =========================================================

if __name__ == "__main__":

    initialize_database()


    server = ThreadingHTTPServer(
        (HOST, PORT),
        RequestHandler
    )


    print()
    print("=" * 60)
    print("        OUVIDORIA MUNICIPAL")
    print("=" * 60)
    print()
    print(f"Backend: http://localhost:{PORT}")
    print("Banco: SQLite")
    print("Usuário de teste: roberth")
    print("Senha de teste: 123456")
    print()
    print("Servidor iniciado.")
    print("Pressione CTRL+C para parar.")
    print()


    try:

        server.serve_forever()

    except KeyboardInterrupt:

        print()
        print("Servidor encerrado.")

    finally:

        server.server_close()