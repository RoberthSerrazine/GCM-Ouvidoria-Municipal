/* =========================================================
   CONFIGURAÇÃO
========================================================= */

const pageNames = {
    dashboard: "Dashboard",
    atendimentos: "Atendimentos",
    cgm: "Cadastro de Munícipes",
    ouvidoria: "Ouvidoria + IA",
    novoTicket: "Novo Ticket",
    carta: "Carta de Serviços",
    campo: "Campo",
    mapa: "Mapa",
    relatorios: "BI / Relatórios",
    usuarios: "Usuários",
    secretarias: "Secretarias",
    whatsapp: "WhatsApp",
    configuracoes: "Configurações",
    integracoes: "Integrações"
};

let currentUser = null;
let tickets = [];
let currentCitizen = null;
let currentAnalysis = null;


function go(page) {

    const pages = document.querySelectorAll(".page");

    pages.forEach(section => {
        section.classList.remove("active");
    });


    const selectedPage = document.getElementById(page);

    if (!selectedPage) {
        console.warn("Página não encontrada:", page);
        return;
    }


    selectedPage.classList.add("active");


    const menuItems = document.querySelectorAll(".nav-item");

    menuItems.forEach(item => {

        item.classList.remove("active");

        if (item.dataset.page === page) {
            item.classList.add("active");
        }

    });


    const title = document.getElementById("pageTitle");

    if (title) {
        title.textContent = pageNames[page] || page;
    }


    if (page === "dashboard") {
        renderDashboard();
    }


    if (page === "atendimentos") {
        renderTickets();
    }


    if (page === "relatorios") {
        renderReports();
    }
}


/* =========================================================
   MENU LATERAL
========================================================= */

document.querySelectorAll(".nav-item").forEach(item => {

    item.addEventListener("click", () => {

        const page = item.dataset.page;

        go(page);

    });

});


/* =========================================================
   LOGIN
========================================================= */

const loginForm =
    document.getElementById("loginForm");


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            const username =
                document
                    .getElementById("loginUser")
                    .value
                    .trim();


            const password =
                document
                    .getElementById("loginPassword")
                    .value;


            const loginError =
                document.getElementById(
                    "loginError"
                );


            loginError.textContent =
                "Entrando...";


            try {

                const response =
                    await fetch(
                        "/api/login",
                        {

                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                username,
                                password

                            })

                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.error ||
                        "Usuário ou senha inválidos."
                    );

                }


                if (!data.user) {
                    throw new Error(
                        "Resposta de login inválida."
                    );
                }

                currentUser = {

                    id:
                        data.user.id,

                    username:
                        data.user.username,

                    name:
                        data.user.name,

                    role:
                        data.user.role

                };


                sessionStorage.setItem(
                    "currentUser",
                    JSON.stringify(
                        currentUser
                    )
                );


                loginError.textContent = "";

                openApplication();


            } catch (error) {

                console.error(
                    "Erro no login:",
                    error
                );


                loginError.textContent =
                    error.message ||
                    "Não foi possível realizar o login.";

            }

        }
    );

}

/* =========================================================
   ABRIR SISTEMA
========================================================= */

function openApplication() {

    const loginScreen =
        document.getElementById("loginScreen");

    const app =
        document.getElementById("app");


    loginScreen.classList.add("hidden");

    app.classList.remove("hidden");


    updateUserInterface();


    loadTickets();


    go("dashboard");

}


/* =========================================================
   ATUALIZAR USUÁRIO NA INTERFACE
========================================================= */

function updateUserInterface() {

    if (!currentUser) {
        return;
    }


    const welcomeTitle =
        document.getElementById("welcomeTitle");


    const userName =
        document.getElementById("userName");


    const userRole =
        document.getElementById("userRole");


    const userAvatar =
        document.getElementById("userAvatar");


    if (welcomeTitle) {

        welcomeTitle.textContent =
            `Olá, ${currentUser.name}! 👋`;

    }


    if (userName) {

        userName.textContent =
            currentUser.name;

    }


    if (userRole) {

        userRole.textContent =
            currentUser.role;

    }


    if (userAvatar) {

        userAvatar.textContent =
            currentUser.name
                .charAt(0)
                .toUpperCase();

    }

}


/* =========================================================
   LOGOUT
========================================================= */

const logoutBtn =
    document.getElementById("logoutBtn");


if (logoutBtn) {

    logoutBtn.addEventListener("click", () => {

        sessionStorage.removeItem("currentUser");

        currentUser = null;

        location.reload();

    });

}


/* =========================================================
   TICKETS DE TESTE
========================================================= */

async function loadTickets() {

    try {

        const response =
            await fetch("/api/tickets");

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.error ||
                "Não foi possível carregar os tickets."
            );

        }

        tickets =
            Array.isArray(data)
                ? data
                : [];

        renderDashboard();

        const currentPage =
            document.querySelector(".page.active");

        if (
            currentPage &&
            currentPage.id === "atendimentos"
        ) {
            renderTickets();
        }

    } catch (error) {

        console.error(
            "Erro ao carregar tickets:",
            error
        );

        tickets = [];

        renderDashboard();

    }

}


/* =========================================================
   DASHBOARD
========================================================= */

function renderDashboard() {

    const pending =
        tickets.filter(
            ticket => ticket.status === "Pendente"
        ).length;


    const attending =
        tickets.filter(
            ticket => ticket.status === "Em atendimento"
        ).length;


    const overdue =
        tickets.filter(
            ticket => ticket.status === "SLA estourado"
        ).length;


    const resolved =
        tickets.filter(
            ticket => ticket.status === "Resolvido"
        ).length;


    document.getElementById(
        "statPendentes"
    ).textContent = pending;


    document.getElementById(
        "statAtendimento"
    ).textContent = attending;


    document.getElementById(
        "statSla"
    ).textContent = overdue;


    document.getElementById(
        "statResolvidos"
    ).textContent = resolved;


    renderRecentTickets();

}


/* =========================================================
   TICKETS RECENTES
========================================================= */

function renderRecentTickets() {

    const container =
        document.getElementById("recentTickets");


    if (!tickets.length) {

        container.innerHTML = `
            <div class="empty">
                Nenhum atendimento encontrado.
            </div>
        `;

        return;

    }


    container.innerHTML = `

        <div class="ticket-row header">

            <span>PROTOCOLO</span>

            <span>MUNÍCIPE</span>

            <span>ASSUNTO</span>

            <span>SECRETARIA</span>

            <span>PRIORIDADE</span>

            <span>STATUS</span>

        </div>

        ${tickets
            .slice(0, 6)
            .map(ticket => createTicketRow(ticket))
            .join("")
        }

    `;

}


/* =========================================================
   TABELA DE TICKETS
========================================================= */

function renderTickets() {

    const table =
        document.getElementById("ticketsTable");


    const search =
        document
            .getElementById("ticketSearch")
            .value
            .toLowerCase();


    const status =
        document.getElementById("ticketStatus")
            .value;


    const filteredTickets =
        tickets.filter(ticket => {

            const searchableText = `

                ${ticket.protocolo}
                ${ticket.municipe}
                ${ticket.assunto}
                ${ticket.secretaria}

            `.toLowerCase();


            const matchesSearch =
                searchableText.includes(search);


            const matchesStatus =
                !status ||
                ticket.status === status;


            return (
                matchesSearch &&
                matchesStatus
            );

        });


    if (!filteredTickets.length) {

        table.innerHTML = `
            <div class="empty">
                Nenhum ticket encontrado.
            </div>
        `;

        return;

    }


    table.innerHTML = `

        <div class="ticket-row header">

            <span>PROTOCOLO</span>

            <span>MUNÍCIPE</span>

            <span>ASSUNTO</span>

            <span>SECRETARIA</span>

            <span>PRIORIDADE</span>

            <span>STATUS</span>

        </div>

        ${filteredTickets
            .map(ticket => createTicketRow(ticket))
            .join("")
        }

    `;

}


/* =========================================================
   LINHA DE TICKET
========================================================= */

function createTicketRow(ticket) {

    let statusClass = "";


    if (ticket.status === "Resolvido") {

        statusClass = "resolved";

    }


    if (ticket.status === "SLA estourado") {

        statusClass = "overdue";

    }


    return `

        <div class="ticket-row">

            <strong>
                ${escapeHTML(ticket.protocolo)}
            </strong>

            <span>
                ${escapeHTML(ticket.municipe)}
            </span>

            <span>
                ${escapeHTML(ticket.assunto)}
            </span>

            <span>
                ${escapeHTML(ticket.secretaria)}
            </span>

            <span>
                ${escapeHTML(ticket.prioridade)}
            </span>

            <span class="status ${statusClass}">
                ${escapeHTML(ticket.status)}
            </span>

        </div>

    `;

}


/* =========================================================
   PESQUISA DE TICKETS
========================================================= */

const ticketSearch =
    document.getElementById("ticketSearch");


const ticketStatus =
    document.getElementById("ticketStatus");


if (ticketSearch) {

    ticketSearch.addEventListener(
        "input",
        renderTickets
    );

}


if (ticketStatus) {

    ticketStatus.addEventListener(
        "change",
        renderTickets
    );

}


/* =========================================================
   NOVO TICKET
========================================================= */

const newTicketBtn =
    document.getElementById("newTicketBtn");


if (newTicketBtn) {

    newTicketBtn.addEventListener(
        "click",
        () => go("novoTicket")
    );

}


const createTicketBtn =
    document.getElementById("createTicketBtn");


if (createTicketBtn) {

    createTicketBtn.addEventListener(
        "click",
        createManualTicket
    );

}


async function createManualTicket() {

    const citizen =
        document
            .getElementById("ticketCitizen")
            .value
            .trim();


    const subject =
        document
            .getElementById("ticketSubject")
            .value
            .trim();


    const description =
        document
            .getElementById("ticketDescription")
            .value
            .trim();


    const department =
        document
            .getElementById("ticketDepartment")
            .value;


    const priority =
        document
            .getElementById("ticketPriority")
            .value;


    if (
        !citizen ||
        !subject ||
        !description
    ) {

        alert(
            "Preencha o munícipe, assunto e descrição."
        );

        return;

    }


    try {

        createTicketBtn.disabled = true;

        createTicketBtn.textContent =
            "Criando...";


        const response =
            await fetch(
                "/api/tickets",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        municipe:
                            citizen,

                        assunto:
                            subject,

                        descricao:
                            description,

                        secretaria:
                            department,

                        equipe:
                            "A definir",

                        prioridade:
                            priority,

                        status:
                            "Pendente"

                    })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.error ||
                "Não foi possível criar o ticket."
            );

        }


        tickets.unshift(data);


        clearTicketForm();


        alert(
            `Ticket ${data.protocolo} criado com sucesso!`
        );


        go("atendimentos");


    } catch (error) {

        console.error(
            "Erro ao criar ticket:",
            error
        );


        alert(
            error.message ||
            "Não foi possível criar o ticket."
        );


    } finally {

        createTicketBtn.disabled = false;

        createTicketBtn.textContent =
            "Criar ticket";

    }

}


/* =========================================================
   PROTOCOLO
========================================================= */

function generateProtocol() {

    const number =
        tickets.length + 1;


    return (
        "OUV-2026-" +
        String(number).padStart(6, "0")
    );

}


/* =========================================================
   SLA
========================================================= */

function calculateSLA(priority) {

    const sla = {

        "Urgente": "6 horas",

        "Alta": "12 horas",

        "Normal": "24 horas",

        "Baixa": "48 horas"

    };


    return sla[priority] || "24 horas";

}


/* =========================================================
   LIMPAR FORMULÁRIO
========================================================= */

function clearTicketForm() {

    document.getElementById(
        "ticketCitizen"
    ).value = "";


    document.getElementById(
        "ticketSubject"
    ).value = "";


    document.getElementById(
        "ticketDescription"
    ).value = "";


    document.getElementById(
        "ticketDepartment"
    ).selectedIndex = 0;


    document.getElementById(
        "ticketPriority"
    ).value = "Normal";

}


/* =========================================================
   CGM — CONSULTA
========================================================= */

const searchCitizenBtn =
    document.getElementById(
        "searchCitizenBtn"
    );


if (searchCitizenBtn) {

    searchCitizenBtn.addEventListener(
        "click",
        searchCitizen
    );

}

/* =========================================================
   CGM — CADASTRO DE MUNÍCIPE
========================================================= */

const registerCitizenBtn =
    document.getElementById(
        "registerCitizenBtn"
    );


if (registerCitizenBtn) {

    registerCitizenBtn.addEventListener(
        "click",
        registerCitizen
    );

}


async function registerCitizen() {

    const cpf =
        document
            .getElementById("registerCpf")
            .value
            .trim();


    const nascimento =
        document
            .getElementById("registerBirthDate")
            .value;


    const nome =
        document
            .getElementById("registerName")
            .value
            .trim();


    const telefone =
        document
            .getElementById("registerPhone")
            .value
            .trim();


    const email =
        document
            .getElementById("registerEmail")
            .value
            .trim();


    const endereco =
        document
            .getElementById("registerAddress")
            .value
            .trim();


    const result =
        document.getElementById(
            "registerCitizenResult"
        );


    /* -----------------------------------------
       VALIDAÇÕES
    ----------------------------------------- */

    if (
        !cpf ||
        !nascimento ||
        !nome
    ) {

        result.innerHTML = `
            <div class="confidence">
                Informe CPF, data de nascimento
                e nome completo.
            </div>
        `;

        return;

    }


    /* -----------------------------------------
       ENVIO PARA O BACKEND
    ----------------------------------------- */

    try {

        registerCitizenBtn.disabled = true;

        registerCitizenBtn.textContent =
            "Cadastrando...";


        const response =
            await fetch(
                "http://localhost:8000/api/municipes",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        cpf:
                            cpf.replace(/\D/g, ""),

                        nascimento,

                        nome,

                        telefone,

                        email,

                        endereco

                    })

                }
            );


        const data =
            await response.json();


        /* -----------------------------------------
           ERRO DO BACKEND
        ----------------------------------------- */

        if (!response.ok) {

            throw new Error(
                data.error ||
                "Não foi possível cadastrar o munícipe."
            );

        }


        /* -----------------------------------------
           CADASTRO REALIZADO
        ----------------------------------------- */

        result.innerHTML = `

            <div class="confidence">

                ✓ Munícipe cadastrado com sucesso.

                <br><br>

                <strong>CGM:</strong>
                ${escapeHTML(data.cgm)}

                <br>

                <strong>Nome:</strong>
                ${escapeHTML(data.nome)}

            </div>

        `;


        /* -----------------------------------------
           LIMPAR FORMULÁRIO
        ----------------------------------------- */

        document
            .getElementById("registerCpf")
            .value = "";

        document
            .getElementById("registerBirthDate")
            .value = "";

        document
            .getElementById("registerName")
            .value = "";

        document
            .getElementById("registerPhone")
            .value = "";

        document
            .getElementById("registerEmail")
            .value = "";

        document
            .getElementById("registerAddress")
            .value = "";


    } catch (error) {

        console.error(
            "Erro ao cadastrar munícipe:",
            error
        );


        result.innerHTML = `

            <div class="confidence">

                ✕ Erro ao cadastrar:

                <br><br>

                ${escapeHTML(error.message)}

            </div>

        `;


    } finally {

        registerCitizenBtn.disabled = false;

        registerCitizenBtn.textContent =
            "Cadastrar munícipe";

    }

}

async function searchCitizen() {

    const cpfInput =
        document.getElementById("cpf");

    const birthDateInput =
        document.getElementById("birthDate");

    const result =
        document.getElementById("cgmResult");


    const cpf =
        cpfInput.value
            .replace(/\D/g, "")
            .trim();


    const birthDate =
        birthDateInput.value;


    /* -----------------------------------------
       VALIDAÇÃO
    ----------------------------------------- */

    if (!cpf || !birthDate) {

        result.innerHTML = `
            <div class="confidence">
                Informe o CPF e a data de nascimento.
            </div>
        `;

        return;
    }


    if (cpf.length !== 11) {

        result.innerHTML = `
            <div class="confidence">
                Informe um CPF válido.
            </div>
        `;

        return;
    }


    /* -----------------------------------------
       CONSULTA AO BACKEND
    ----------------------------------------- */

    try {

        result.innerHTML = `
            <div class="confidence">
                Consultando munícipe...
            </div>
        `;

const response =
    await fetch(
        `/api/municipes?cpf=${encodeURIComponent(cpf)}&nascimento=${encodeURIComponent(birthDate)}`
    );

        const data =
            await response.json();


        /* -----------------------------------------
           MUNÍCIPE NÃO ENCONTRADO
        ----------------------------------------- */

        if (!response.ok) {

            result.innerHTML = `
                <div class="confidence">
                    Munícipe não encontrado.
                </div>
            `;

            return;
        }


        /* -----------------------------------------
           MUNÍCIPE ENCONTRADO
        ----------------------------------------- */

        currentCitizen = data;


        showCitizen();


        result.innerHTML = `
            <div class="confidence">
                ✓ Munícipe encontrado.
            </div>
        `;


    } catch (error) {

        console.error(
            "Erro ao consultar munícipe:",
            error
        );


        result.innerHTML = `
            <div class="confidence">
                ✕ Não foi possível consultar o servidor.
                <br><br>
                Verifique se o server.py está funcionando.
            </div>
        `;

    }

}



/* =========================================================
   EXIBIR PERFIL
========================================================= */

function showCitizen() {

    const profile =
        document.getElementById(
            "citizenProfile"
        );


    profile.innerHTML = `

        <h3>
            ${escapeHTML(currentCitizen.nome)}
        </h3>

        <p>
            <strong>CGM:</strong>
            ${escapeHTML(currentCitizen.cgm)}
        </p>

        <p>
            <strong>CPF:</strong>
            ${escapeHTML(currentCitizen.cpf)}
        </p>

        <p>
            <strong>Nascimento:</strong>
            ${escapeHTML(currentCitizen.nascimento)}
        </p>

        <p>
            <strong>Telefone:</strong>
            ${escapeHTML(currentCitizen.telefone)}
        </p>

        <p>
            <strong>E-mail:</strong>
            ${escapeHTML(currentCitizen.email)}
        </p>

        <p>
            <strong>Endereço:</strong>
            ${escapeHTML(currentCitizen.endereco)}
        </p>

        <br>

        <button
            class="primary"
            onclick="openCitizenOuvidoria()"
        >
            + Nova manifestação
        </button>

    `;

}


/* =========================================================
   ABRIR OUVIDORIA DO MUNÍCIPE
========================================================= */

function openCitizenOuvidoria() {

    go("ouvidoria");


    document.getElementById(
        "manifestCpf"
    ).value = currentCitizen.cpf;

}


/* =========================================================
   EXEMPLOS PARA IA
========================================================= */

function setExample(text) {

    document.getElementById(
        "manifestation"
    ).value = text;

}


/* =========================================================
   IA — ANÁLISE
========================================================= */

const analyzeBtn =
    document.getElementById(
        "analyzeBtn"
    );


if (analyzeBtn) {

    analyzeBtn.addEventListener(
        "click",
        analyzeManifestation
    );

}


function analyzeManifestation() {

    const text =
        document
            .getElementById("manifestation")
            .value
            .trim()
            .toLowerCase();


    if (!text) {

        alert(
            "Digite a manifestação do cidadão."
        );

        return;

    }


    currentAnalysis =
        classifyManifestation(text);


    renderAIResult();

}


/* =========================================================
   CLASSIFICAÇÃO DA MANIFESTAÇÃO
========================================================= */

function classifyManifestation(text) {

    let result = {

        categoria: "Outros",

        secretaria: "Ouvidoria Geral",

        equipe: "Atendimento",

        prioridade: "Normal",

        resumo: text,

        confianca: 60

    };


    /*
        ILUMINAÇÃO
    */

    if (
        text.includes("poste") ||
        text.includes("lâmpada") ||
        text.includes("lampada") ||
        text.includes("iluminação") ||
        text.includes("iluminacao") ||
        text.includes("luz")
    ) {

        result = {

            ...result,

            categoria: "Iluminação pública",

            secretaria: "Serviços Públicos",

            equipe: "Iluminação",

            confianca: 95

        };

    }


    /*
        OBRAS
    */

    else if (
        text.includes("buraco") ||
        text.includes("asfalto") ||
        text.includes("pavimento") ||
        text.includes("calçada") ||
        text.includes("calcada") ||
        text.includes("rua")
    ) {

        result = {

            ...result,

            categoria: "Infraestrutura viária",

            secretaria: "Obras",

            equipe: "Manutenção viária",

            confianca: 92

        };

    }


    /*
        EDUCAÇÃO
    */

    else if (
        text.includes("escola") ||
        text.includes("professor") ||
        text.includes("merenda") ||
        text.includes("aluno") ||
        text.includes("matrícula") ||
        text.includes("matricula")
    ) {

        result = {

            ...result,

            categoria: "Educação",

            secretaria: "Educação",

            equipe: "Atendimento Escolar",

            confianca: 94

        };

    }


    /*
        SAÚDE
    */

    else if (
        text.includes("remédio") ||
        text.includes("remedio") ||
        text.includes("medicamento") ||
        text.includes("ubs") ||
        text.includes("saúde") ||
        text.includes("saude") ||
        text.includes("médico") ||
        text.includes("medico")
    ) {

        result = {

            ...result,

            categoria: "Saúde",

            secretaria: "Saúde",

            equipe: "Atendimento / Farmácia",

            confianca: 94

        };

    }


    /*
        LIMPEZA
    */

    else if (
        text.includes("lixo") ||
        text.includes("coleta") ||
        text.includes("entulho") ||
        text.includes("limpeza")
    ) {

        result = {

            ...result,

            categoria: "Limpeza urbana",

            secretaria: "Serviços Públicos",

            equipe: "Limpeza / Coleta",

            confianca: 93

        };

    }


    /*
        DRENAGEM
    */

    else if (
        text.includes("água") ||
        text.includes("agua") ||
        text.includes("alagamento") ||
        text.includes("enchente") ||
        text.includes("vazamento") ||
        text.includes("drenagem")
    ) {

        result = {

            ...result,

            categoria: "Drenagem / Alagamento",

            secretaria: "Obras",

            equipe: "Drenagem",

            prioridade: "Alta",

            confianca: 91

        };

    }


    /*
        PRIORIDADE AUTOMÁTICA
    */

    if (
        text.includes("urgente") ||
        text.includes("perigo") ||
        text.includes("risco de vida") ||
        text.includes("acidente") ||
        text.includes("emergência") ||
        text.includes("emergencia")
    ) {

        result.prioridade = "Urgente";

    }


    return result;

}


/* =========================================================
   MOSTRAR RESULTADO DA IA
========================================================= */

function renderAIResult() {

    const container =
        document.getElementById(
            "aiResult"
        );


    container.innerHTML = `

        <h3>
            ✦ Análise da manifestação
        </h3>


        ${analysisItem(
            "Categoria",
            currentAnalysis.categoria
        )}


        ${analysisItem(
            "Secretaria",
            currentAnalysis.secretaria
        )}


        ${analysisItem(
            "Equipe",
            currentAnalysis.equipe
        )}


        ${analysisItem(
            "Prioridade",
            currentAnalysis.prioridade
        )}


        ${analysisItem(
            "Resumo",
            currentAnalysis.resumo
        )}


        <div class="confidence">

            Confiança da classificação:

            <strong>
                ${currentAnalysis.confianca}%
            </strong>

        </div>


        <div class="ai-actions">

            <button
                class="primary"
                onclick="confirmAnalysis()"
            >
                ✓ Confirmar e abrir ticket
            </button>


            <button
                onclick="document.getElementById('manifestation').focus()"
            >
                Corrigir
            </button>

        </div>

    `;

}


/* =========================================================
   ITEM DA ANÁLISE
========================================================= */

function analysisItem(label, value) {

    return `

        <div class="analysis-item">

            <span>
                ${label}
            </span>

            <strong>
                ${escapeHTML(value)}
            </strong>

        </div>

    `;

}


/* =========================================================
   CONFIRMAR ANÁLISE
========================================================= */

function confirmAnalysis() {

    if (!currentAnalysis) {

        return;

    }


    const cpf =
        document
            .getElementById("manifestCpf")
            .value
            .trim();


    const description =
        document
            .getElementById("manifestation")
            .value
            .trim();


    const protocol =
        generateProtocol();


    const ticket = {

        protocolo: protocol,

        municipe:
            currentCitizen
                ? currentCitizen.nome
                : "Munícipe não identificado",

        cpf: cpf,

        assunto:
            currentAnalysis.categoria,

        descricao:
            description,

        secretaria:
            currentAnalysis.secretaria,

        equipe:
            currentAnalysis.equipe,

        prioridade:
            currentAnalysis.prioridade,

        status:
            "Pendente",

        sla:
            calculateSLA(
                currentAnalysis.prioridade
            )

    };


    tickets.unshift(ticket);


    document.getElementById(
        "aiResult"
    ).innerHTML = `

        <div class="confidence">

            ✓ Ticket criado com sucesso!

        </div>


        ${analysisItem(
            "Protocolo",
            protocol
        )}


        ${analysisItem(
            "Secretaria",
            ticket.secretaria
        )}


        ${analysisItem(
            "Equipe",
            ticket.equipe
        )}


        ${analysisItem(
            "SLA",
            ticket.sla
        )}


        <br>


        <button
            class="primary"
            onclick="go('atendimentos')"
        >
            Ver atendimento
        </button>

    `;


    renderDashboard();

}


/* =========================================================
   RELATÓRIOS
========================================================= */

function renderReports() {

    const total =
        tickets.length;


    const resolved =
        tickets.filter(
            ticket =>
                ticket.status === "Resolvido"
        ).length;


    document.getElementById(
        "reportTotal"
    ).textContent = total;


    document.getElementById(
        "reportResolved"
    ).textContent = resolved;

}


/* =========================================================
   RESTAURAR LOGIN
========================================================= */

function restoreSession() {

    const savedUser =
        sessionStorage.getItem(
            "currentUser"
        );


    if (!savedUser) {

        return;

    }


    try {

        currentUser =
            JSON.parse(savedUser);


        openApplication();

    } catch (error) {

        sessionStorage.removeItem(
            "currentUser"
        );

    }

}


/* =========================================================
   SEGURANÇA BÁSICA PARA HTML
========================================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =========================================================
   INICIALIZAÇÃO
========================================================= */

restoreSession();
