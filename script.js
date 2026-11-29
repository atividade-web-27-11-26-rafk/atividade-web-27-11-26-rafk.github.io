
let adicionar = document.querySelector("#adicionar");
let listar_tarefas = document.querySelector("#lista_tarefas");
let input_titulo = document.querySelector("#input_titulo");
let input_descricao = document.querySelector("#input_descricao");
let input_localizacao = document.querySelector("#input_localizacao");

let tarefas = [];
let proximo_id = 0;


function adicionar_tarefa(latitude = null, longitude = null) {
    tarefas.push({
        id: proximo_id,
        titulo: input_titulo.value.trim(),
        descricao: input_descricao.value.trim(),
        latitude: latitude,
        longitude: longitude
    });

    input_titulo.value = "";
    input_descricao.value = "";
    input_localizacao.checked = false;

    proximo_id++;

    mostrar_tarefas();
}


function apagar_tarefa(id) {
    tarefas = tarefas.filter(function(tarefa) {
        return tarefa.id !== id;
    });

    mostrar_tarefas();
}


function mostrar_tarefas() {
    listar_tarefas.innerHTML = "";

    tarefas.forEach(function(tarefa) {
        const div = document.createElement("div");

        const titulo = document.createElement("h2");
        titulo.textContent = tarefa.titulo;

        const descricao = document.createElement("p");
        descricao.textContent = tarefa.descricao;

        const localizacao = document.createElement("p");

        if (tarefa.latitude !== null && tarefa.longitude !== null) {
            localizacao.textContent =
                `Latitude: ${tarefa.latitude} - Longitude: ${tarefa.longitude}`;
        } else {
            localizacao.textContent = "Localização não informada";
        }

        const botao_apagar = document.createElement("button");

        botao_apagar.textContent = "Apagar";

        botao_apagar.addEventListener("click", function() {
            apagar_tarefa(tarefa.id);
        });

        div.appendChild(titulo);
        div.appendChild(descricao);
        div.appendChild(localizacao);
        div.appendChild(botao_apagar);

        listar_tarefas.appendChild(div);
    });
}


adicionar.addEventListener("click", function() {

    if ("vibrate" in navigator) {
        navigator.vibrate(500);
    }

    if (input_titulo.value.trim().length === 0) {
        // Aviso de que o título é obrigatório.
        return;
    }

    if (!input_localizacao.checked) {
        adicionar_tarefa();
        return;
    }

    if (!navigator.geolocation) {
        // Aviso de que a geolocalização não é suportada.
        adicionar_tarefa();
        return;
    }

    navigator.geolocation.getCurrentPosition(

        function(position) {
            let latitude = position.coords.latitude;
            let longitude = position.coords.longitude;

            adicionar_tarefa(latitude, longitude);
        },

        function(error) {
            // Aviso de que não foi possível obter a localização.
            adicionar_tarefa();
        }

    );

});
