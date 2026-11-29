let adicionar = document.querySelector("#adicionar");
let listar_tarefas = document.querySelector("#lista_tarefas");
let input_titulo = document.querySelector("#input_titulo");
let input_descricao = document.querySelector("#input_descricao");
let input_localizacao = document.querySelector("#input_localizacao");
let formulario = document.querySelector("#form_tarefa");
let avisos = document.querySelector("#avisos");
let contador_tarefas = document.querySelector("#contador_tarefas");
let barra_progresso = document.querySelector("#barra_progresso");
let progresso_concluido = document.querySelector("#progresso_concluido");
let texto_progresso = document.querySelector("#texto_progresso");
let percentual_progresso = document.querySelector("#percentual_progresso");
let alternar_tema = document.querySelector("#alternar_tema");
let texto_tema = document.querySelector("#texto_tema");
let icone_tema = document.querySelector("#icone_tema");
let dialog_configuracoes = document.querySelector("#dialog_configuracoes");
let abrir_configuracoes = document.querySelector("#abrir_configuracoes");
let fechar_configuracoes = document.querySelector("#fechar_configuracoes");
let concluir_configuracoes = document.querySelector("#concluir_configuracoes");
let config_sons = document.querySelector("#config_sons");
let config_vibracoes = document.querySelector("#config_vibracoes");

function carregar_tarefas() {
    try {
        const salvas = JSON.parse(localStorage.getItem("lista-tarefas") || "[]");
        if (!Array.isArray(salvas)) {
            return [];
        }

        return salvas.filter(function(item) {
            return item && typeof item.titulo === "string";
        }).map(function(item, indice) {
            const idNumerico = Number(item.id);
            return {
                id: Number.isSafeInteger(idNumerico) ? idNumerico : indice,
                titulo: item.titulo,
                descricao: typeof item.descricao === "string" ? item.descricao : "",
                latitude: typeof item.latitude === "number" ? item.latitude : null,
                longitude: typeof item.longitude === "number" ? item.longitude : null,
                concluida: item.concluida === true
            };
        });
    } catch (error) {
        console.warn("Não foi possível carregar as tarefas salvas.", error);
        return [];
    }
}

let tarefas = carregar_tarefas();
let proximo_id = tarefas.reduce(function(maior, tarefa) {
    return Math.max(maior, tarefa.id + 1);
}, 0);
let aviso_timeout;
const conteudo_botao_adicionar = adicionar.innerHTML;

function salvar_tarefas() {
    try {
        localStorage.setItem("lista-tarefas", JSON.stringify(tarefas));
    } catch (error) {
        console.warn("Não foi possível salvar as tarefas.", error);
        mostrar_aviso("Não foi possível salvar suas tarefas neste navegador.", "erro");
    }
}

function carregar_preferencias() {
    const padrao = {
        tema_escuro: false,
        sons: true,
        vibracoes: true
    };

    try {
        const salvas = JSON.parse(localStorage.getItem("preferencias-tarefas") || "{}");
        return {
            tema_escuro: salvas.tema_escuro === true,
            sons: salvas.sons !== false,
            vibracoes: salvas.vibracoes !== false
        };
    } catch (error) {
        console.warn("Não foi possível carregar as preferências salvas.", error);
        return padrao;
    }
}

let preferencias = carregar_preferencias();

function salvar_preferencias() {
    try {
        localStorage.setItem("preferencias-tarefas", JSON.stringify(preferencias));
    } catch (error) {
        console.warn("Não foi possível salvar as preferências.", error);
        mostrar_aviso("Não foi possível salvar suas preferências neste navegador.", "erro");
    }
}

function aplicar_preferencias() {
    document.body.dataset.theme = preferencias.tema_escuro ? "dark" : "light";
    alternar_tema.setAttribute("aria-pressed", String(preferencias.tema_escuro));
    alternar_tema.setAttribute(
        "aria-label",
        preferencias.tema_escuro ? "Ativar tema claro" : "Ativar tema escuro"
    );
    texto_tema.textContent = preferencias.tema_escuro ? "Tema claro" : "Tema escuro";
    icone_tema.textContent = preferencias.tema_escuro ? "☀" : "☾";
    config_sons.checked = preferencias.sons;
    config_vibracoes.checked = preferencias.vibracoes;
    document.querySelector('meta[name="theme-color"]').content =
        preferencias.tema_escuro ? "#141218" : "#f7f4fa";
}

function mostrar_aviso(mensagem, tipo = "info") {
    clearTimeout(aviso_timeout);
    avisos.textContent = mensagem;
    avisos.classList.toggle("is-error", tipo === "erro");
    avisos.classList.add("is-visible");
    aviso_timeout = setTimeout(function() {
        avisos.classList.remove("is-visible");
    }, 3500);
}

function dar_feedback(tipo) {
    const vibracoes = {
        adicionar: 35,
        ler: 20,
        copiar: 35,
        apagar: [30, 25, 30],
        concluir: 25,
        interface: 20
    };

    if (preferencias.vibracoes && "vibrate" in navigator) {
        navigator.vibrate(vibracoes[tipo]);
    }

    const frequencias = {
        adicionar: 720,
        ler: 540,
        copiar: 820,
        apagar: 320,
        concluir: 640,
        interface: 580
    };
    if (preferencias.sons) {
        playSound(frequencias[tipo]);
    }
}

function adicionar_tarefa(
    latitude = null,
    longitude = null,
    mensagem_aviso = "Tarefa adicionada à sua lista."
) {
    tarefas.push({
        id: proximo_id,
        titulo: input_titulo.value.trim(),
        descricao: input_descricao.value.trim(),
        latitude: latitude,
        longitude: longitude,
        concluida: false
    });

    input_titulo.value = "";
    input_titulo.removeAttribute("aria-invalid");
    input_descricao.value = "";
    input_localizacao.checked = false;
    proximo_id++;

    salvar_tarefas();
    mostrar_tarefas();
    mostrar_aviso(mensagem_aviso);
}

function apagar_tarefa(id) {
    tarefas = tarefas.filter(function(tarefa) {
        return tarefa.id !== id;
    });

    salvar_tarefas();
    mostrar_tarefas();
    mostrar_aviso("Tarefa apagada.");
}

function atualizar_progresso() {
    const concluidas = tarefas.filter(function(tarefa) {
        return tarefa.concluida;
    }).length;
    const percentual = tarefas.length === 0
        ? 0
        : Math.round((concluidas / tarefas.length) * 100);
    const resumo = `${concluidas} de ${tarefas.length} ${
        tarefas.length === 1 ? "tarefa concluída" : "tarefas concluídas"
    }`;

    texto_progresso.textContent = resumo;
    percentual_progresso.textContent = `${percentual}%`;
    progresso_concluido.style.width = `${percentual}%`;
    barra_progresso.setAttribute("aria-valuenow", String(percentual));
    barra_progresso.setAttribute("aria-valuetext", resumo);
}

function notificar_planeta() {
    window.dispatchEvent(new CustomEvent("tarefas:atualizadas", {
        detail: { tarefas: tarefas }
    }));
}

window.addEventListener("planeta:pronto", notificar_planeta);

function mostrar_tarefas() {
    listar_tarefas.replaceChildren();

    if (tarefas.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "empty-state";
        vazio.textContent = "Suas tarefas adicionadas aparecerão aqui.";
        listar_tarefas.appendChild(vazio);
    }

    tarefas.forEach(function(tarefa) {
        const div = document.createElement("article");
        div.className = tarefa.concluida ? "task-card is-completed" : "task-card";

        const cabecalho = document.createElement("div");
        cabecalho.className = "task-card-heading";
        const titulo = document.createElement("h3");
        titulo.textContent = tarefa.titulo;

        const controle_conclusao = document.createElement("label");
        controle_conclusao.className = "task-completion";
        const checkbox_conclusao = document.createElement("input");
        checkbox_conclusao.type = "checkbox";
        checkbox_conclusao.checked = tarefa.concluida;
        checkbox_conclusao.setAttribute(
            "aria-label",
            `${tarefa.concluida ? "Desmarcar" : "Marcar"} como concluída: ${tarefa.titulo}`
        );
        const indicador_conclusao = document.createElement("span");
        indicador_conclusao.className = "task-checkmark";
        indicador_conclusao.setAttribute("aria-hidden", "true");
        const texto_conclusao = document.createElement("span");
        texto_conclusao.className = "task-completion-text";
        texto_conclusao.textContent = "Concluída";
        controle_conclusao.append(checkbox_conclusao, indicador_conclusao, texto_conclusao);

        checkbox_conclusao.addEventListener("change", function() {
            tarefa.concluida = checkbox_conclusao.checked;
            div.classList.toggle("is-completed", tarefa.concluida);
            checkbox_conclusao.setAttribute(
                "aria-label",
                `${tarefa.concluida ? "Desmarcar" : "Marcar"} como concluída: ${tarefa.titulo}`
            );
            salvar_tarefas();
            dar_feedback("concluir");
            atualizar_progresso();
            notificar_planeta();
            mostrar_aviso(
                tarefa.concluida ? "Tarefa marcada como concluída." : "Tarefa marcada como pendente."
            );
        });

        cabecalho.append(titulo, controle_conclusao);
        const descricao = document.createElement("p");
        descricao.className = "task-description";
        descricao.textContent = tarefa.descricao || "Sem descrição.";

        const localizacao = document.createElement("p");
        localizacao.className = "task-location";

        const icone_localizacao = document.createElement("span");
        icone_localizacao.setAttribute("aria-hidden", "true");
        icone_localizacao.textContent = "⌖";

        const texto_localizacao = document.createElement("span");
        if (tarefa.latitude !== null && tarefa.longitude !== null) {
            texto_localizacao.textContent =
                `Latitude: ${tarefa.latitude.toFixed(5)} · Longitude: ${tarefa.longitude.toFixed(5)}`;
        } else {
            texto_localizacao.textContent = "Localização não informada";
        }
        localizacao.append(icone_localizacao, texto_localizacao);

        const acoes = document.createElement("div");
        acoes.className = "task-actions";

        const botao_ler = document.createElement("button");
        botao_ler.className = "button button-tonal";
        botao_ler.type = "button";
        botao_ler.textContent = "Ler";
        botao_ler.addEventListener("click", function() {
            dar_feedback("ler");
            if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
                mostrar_aviso("A leitura em voz alta não está disponível neste navegador.", "erro");
                return;
            }

            const texto_falado = tarefa.descricao
                ? `${tarefa.titulo}. ${tarefa.descricao}`
                : tarefa.titulo;
            const mensagem = new SpeechSynthesisUtterance(texto_falado);
            mensagem.lang = "pt-BR";
            speechSynthesis.cancel();
            speechSynthesis.speak(mensagem);
        });

        const botao_copiar = document.createElement("button");
        botao_copiar.className = "button button-outline";
        botao_copiar.type = "button";
        botao_copiar.textContent = "Copiar";
        botao_copiar.addEventListener("click", function() {
            dar_feedback("copiar");
            copiar_texto(tarefa);
        });

        const botao_apagar = document.createElement("button");
        botao_apagar.className = "button button-outline button-danger";
        botao_apagar.type = "button";
        botao_apagar.textContent = "Apagar";
        botao_apagar.addEventListener("click", function() {
            dar_feedback("apagar");
            apagar_tarefa(tarefa.id);
        });

        acoes.append(botao_ler, botao_copiar, botao_apagar);
        div.append(cabecalho, descricao, localizacao, acoes);
        listar_tarefas.appendChild(div);
    });

    contador_tarefas.textContent = `${tarefas.length} ${
        tarefas.length === 1 ? "tarefa" : "tarefas"
    }`;
    atualizar_progresso();
    notificar_planeta();
}

alternar_tema.addEventListener("click", function() {
    dar_feedback("interface");
    preferencias.tema_escuro = !preferencias.tema_escuro;
    aplicar_preferencias();
    salvar_preferencias();
});

abrir_configuracoes.addEventListener("click", function() {
    dar_feedback("interface");
    dialog_configuracoes.showModal();
});

function fechar_dialog_configuracoes() {
    dar_feedback("interface");
    dialog_configuracoes.close();
}

fechar_configuracoes.addEventListener("click", fechar_dialog_configuracoes);
concluir_configuracoes.addEventListener("click", fechar_dialog_configuracoes);
dialog_configuracoes.addEventListener("click", function(event) {
    if (event.target === dialog_configuracoes) {
        fechar_dialog_configuracoes();
    }
});

input_titulo.addEventListener("input", function() {
    if (input_titulo.value.trim().length > 0) {
        input_titulo.removeAttribute("aria-invalid");
    }
});

config_sons.addEventListener("change", function() {
    preferencias.sons = config_sons.checked;
    salvar_preferencias();
});

config_vibracoes.addEventListener("change", function() {
    preferencias.vibracoes = config_vibracoes.checked;
    salvar_preferencias();
});

formulario.addEventListener("submit", function(event) {
    event.preventDefault();
    dar_feedback("adicionar");

    if (input_titulo.value.trim().length === 0) {
        input_titulo.setAttribute("aria-invalid", "true");
        mostrar_aviso("Informe um título para adicionar a tarefa.", "erro");
        input_titulo.focus();
        return;
    }

    if (!input_localizacao.checked) {
        adicionar_tarefa();
        return;
    }

    if (!navigator.geolocation) {
        adicionar_tarefa(
            null,
            null,
            "A localização não é compatível com este navegador. A tarefa foi adicionada sem ela."
        );
        return;
    }

    adicionar.disabled = true;
    adicionar.textContent = "Obtendo localização...";
    navigator.geolocation.getCurrentPosition(
        function(position) {
            adicionar.disabled = false;
            adicionar.innerHTML = conteudo_botao_adicionar;
            adicionar_tarefa(position.coords.latitude, position.coords.longitude);
        },
        function(error) {
            adicionar.disabled = false;
            adicionar.innerHTML = conteudo_botao_adicionar;
            let mensagem;
            if (error.code === error.PERMISSION_DENIED) {
                mensagem = "Permissão de localização negada. A tarefa será adicionada sem localização.";
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                mensagem = "Não foi possível determinar sua localização. A tarefa será adicionada sem ela.";
            } else if (error.code === error.TIMEOUT) {
                mensagem = "A localização demorou demais para responder. A tarefa será adicionada sem ela.";
            } else {
                mensagem = "Ocorreu um erro ao obter a localização. A tarefa será adicionada sem ela.";
            }
            adicionar_tarefa(null, null, mensagem);
        },
        { timeout: 10000 }
    );
});

function playSound(frequencia) {
    if (!("AudioContext" in window)) {
        return;
    }

    try {
        const audio = new AudioContext();
        const oscilador = audio.createOscillator();
        const volume = audio.createGain();

        oscilador.type = "sine";
        oscilador.frequency.setValueAtTime(frequencia, audio.currentTime);
        oscilador.frequency.exponentialRampToValueAtTime(
            frequencia * 1.25,
            audio.currentTime + 0.06
        );
        volume.gain.setValueAtTime(0.0001, audio.currentTime);
        volume.gain.exponentialRampToValueAtTime(0.09, audio.currentTime + 0.015);
        volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.13);

        oscilador.connect(volume);
        volume.connect(audio.destination);
        oscilador.start();
        oscilador.stop(audio.currentTime + 0.14);
        oscilador.onended = function() {
            audio.close();
        };
    } catch (error) {
        console.warn("Não foi possível reproduzir o som de interação.", error);
    }
}

async function copiar_texto(tarefa) {
    try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
            throw new Error("A área de transferência não está disponível.");
        }
        const texto_copiado = tarefa.descricao
            ? `${tarefa.titulo}\n${tarefa.descricao}`
            : tarefa.titulo;
        await navigator.clipboard.writeText(texto_copiado);
        mostrar_aviso("Tarefa copiada para a área de transferência.");
    } catch (error) {
        mostrar_aviso("Não foi possível copiar. Verifique a permissão da área de transferência.", "erro");
    }
}

aplicar_preferencias();
mostrar_tarefas();
