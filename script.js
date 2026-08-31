/* =========================================================
   SCRIPT.JS
   UTILIDADES GERAIS DO SISTEMA
========================================================= */


/* =========================================================
   CPF
========================================================= */

function onlyNumbers(value) {
    return String(value ?? "").replace(/\D/g, "");
}


function formatCPF(value) {

    value = onlyNumbers(value).substring(0, 11);

    if (value.length > 9) {
        return value.replace(
            /(\d{3})(\d{3})(\d{3})(\d{1,2})/,
            "$1.$2.$3-$4"
        );
    }

    if (value.length > 6) {
        return value.replace(
            /(\d{3})(\d{3})(\d{1,3})/,
            "$1.$2.$3"
        );
    }

    if (value.length > 3) {
        return value.replace(
            /(\d{3})(\d{1,3})/,
            "$1.$2"
        );
    }

    return value;
}


function validateCPF(value) {

    const cpf = onlyNumbers(value);

    if (cpf.length !== 11) {
        return false;
    }

    if (/^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    let sum = 0;

    for (let i = 0; i < 9; i++) {
        sum += Number(cpf[i]) * (10 - i);
    }

    let digit = 11 - (sum % 11);

    if (digit >= 10) {
        digit = 0;
    }

    if (digit !== Number(cpf[9])) {
        return false;
    }

    sum = 0;

    for (let i = 0; i < 10; i++) {
        sum += Number(cpf[i]) * (11 - i);
    }

    digit = 11 - (sum % 11);

    if (digit >= 10) {
        digit = 0;
    }

    return digit === Number(cpf[10]);
}


/* =========================================================
   TELEFONE
========================================================= */

function formatPhone(value) {

    value = onlyNumbers(value).substring(0, 11);

    if (value.length <= 2) {
        return value;
    }

    if (value.length <= 6) {
        return value.replace(
            /^(\d{2})(\d+)/,
            "($1) $2"
        );
    }

    if (value.length <= 10) {

        return value.replace(
            /^(\d{2})(\d{4})(\d+)/,
            "($1) $2-$3"
        );

    }

    return value.replace(
        /^(\d{2})(\d{5})(\d{4})/,
        "($1) $2-$3"
    );
}


/* =========================================================
   CEP
========================================================= */

function formatCEP(value) {

    value = onlyNumbers(value).substring(0, 8);

    return value.replace(
        /^(\d{5})(\d{1,3})/,
        "$1-$2"
    );
}


/* =========================================================
   E-MAIL
========================================================= */

function validateEmail(email) {

    const value = String(email ?? "").trim();

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}


/* =========================================================
   DATA
========================================================= */

function formatDate(date) {

    if (!date) {
        return "";
    }

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "";
    }

    return value.toLocaleDateString("pt-BR");
}


function formatDateTime(date) {

    if (!date) {
        return "";
    }

    const value = new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "";
    }

    return value.toLocaleString("pt-BR");
}


/* =========================================================
   MOEDA
========================================================= */

function formatCurrency(value) {

    const number = Number(value);

    if (Number.isNaN(number)) {
        return "R$ 0,00";
    }

    return number.toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );
}


/* =========================================================
   TEXTO
========================================================= */

function normalizeText(value) {

    return String(value ?? "")
        .trim()
        .replace(/\s+/g, " ");
}


function capitalize(value) {

    const text = normalizeText(value);

    if (!text) {
        return "";
    }

    return text.charAt(0).toUpperCase()
        + text.slice(1);
}


/* =========================================================
   ESCAPE HTML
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
   ID ÚNICO
========================================================= */

function generateUniqueId(prefix = "ID") {

    const timestamp =
        Date.now().toString(36);

    const random =
        Math.random()
            .toString(36)
            .substring(2, 8);

    return `${prefix}-${timestamp}-${random}`
        .toUpperCase();
}


/* =========================================================
   DEBOUNCE
   Útil para pesquisas e consultas ao backend.
========================================================= */

function debounce(callback, delay = 300) {

    let timeout;

    return (...args) => {

        clearTimeout(timeout);

        timeout = setTimeout(() => {

            callback(...args);

        }, delay);

    };
}


/* =========================================================
   LOCAL STORAGE
========================================================= */

function saveLocal(key, value) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(value)
        );

        return true;

    } catch (error) {

        console.error(
            "Erro ao salvar dados:",
            error
        );

        return false;
    }
}


function getLocal(key, defaultValue = null) {

    try {

        const value =
            localStorage.getItem(key);

        if (value === null) {
            return defaultValue;
        }

        return JSON.parse(value);

    } catch (error) {

        console.error(
            "Erro ao ler dados:",
            error
        );

        return defaultValue;
    }
}


function removeLocal(key) {

    localStorage.removeItem(key);

}


/* =========================================================
   APLICAR MÁSCARAS AUTOMATICAMENTE
========================================================= */

function initializeMasks() {

    const cpfInputs =
        document.querySelectorAll(
            "#cpf, #manifestCpf"
        );

    cpfInputs.forEach(input => {

        input.addEventListener(
            "input",
            () => {

                input.value =
                    formatCPF(input.value);

            }
        );

    });


    const phoneInputs =
        document.querySelectorAll(
            'input[type="tel"]'
        );

    phoneInputs.forEach(input => {

        input.addEventListener(
            "input",
            () => {

                input.value =
                    formatPhone(input.value);

            }
        );

    });


    const cepInputs =
        document.querySelectorAll(
            'input[id*="cep" i], input[name*="cep" i]'
        );

    cepInputs.forEach(input => {

        input.addEventListener(
            "input",
            () => {

                input.value =
                    formatCEP(input.value);

            }
        );

    });

}


/* =========================================================
   CONTADOR DE CARACTERES
========================================================= */

function initializeCharacterCounters() {

    const textareas =
        document.querySelectorAll(
            "textarea"
        );

    textareas.forEach(textarea => {

        const maxLength =
            textarea.getAttribute("maxlength");

        if (!maxLength) {
            return;
        }

        const counter =
            document.createElement("small");

        counter.className =
            "character-counter";

        counter.textContent =
            `0 / ${maxLength}`;

        textarea.insertAdjacentElement(
            "afterend",
            counter
        );

        textarea.addEventListener(
            "input",
            () => {

                counter.textContent =
                    `${textarea.value.length} / ${maxLength}`;

            }
        );

    });

}


/* =========================================================
   EVITAR DUPLO ENVIO
========================================================= */

function preventDoubleSubmit() {

    const forms =
        document.querySelectorAll("form");

    forms.forEach(form => {

        form.addEventListener(
            "submit",
            () => {

                const button =
                    form.querySelector(
                        'button[type="submit"]'
                    );

                if (!button) {
                    return;
                }

                button.disabled = true;

                setTimeout(() => {

                    button.disabled = false;

                }, 2000);

            }
        );

    });

}


/* =========================================================
   INICIALIZAÇÃO
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeMasks();

        initializeCharacterCounters();

        preventDoubleSubmit();

    }
);
/* =========================================================
   NAVEGAÇÃO
========================================================= */

/*
   O app.js mantém a configuração de páginas do sistema.
   Este arquivo contém apenas utilidades gerais.
*/
