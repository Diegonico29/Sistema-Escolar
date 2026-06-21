/* ==================================  Local Storage ============================*/
/* função responsável por buscar os dados na local Storage */
const getData = (key) => JSON.parse(localStorage.getItem(key)) || [];
/* função responsável por incluir novos dados na local Storage */
const setData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

function isDataPassada(data) {
    if (!data) return false;
    const limite = new Date(data + 'T23:59:59');
    return new Date() > limite;
}

function getUltimoHistoricoRegistro(registro) {
    if (!registro || !Array.isArray(registro.historico) || registro.historico.length === 0) return null;
    return registro.historico[registro.historico.length - 1];
}

function getPresencaAtual(registro) {
    const ultimo = getUltimoHistoricoRegistro(registro);
    return ultimo ? ultimo.presente : false;
}

function adicionarHistoricoPresenca(registro, presente, justificativa = "") {
    if (!registro.historico) registro.historico = [];
    const ultimo = getUltimoHistoricoRegistro(registro);
    if (ultimo && ultimo.presente === presente) return false;
    const entrada = {
        presente,
        timestamp: new Date().toISOString()
    };
    if (justificativa) entrada.justificativa = justificativa;
    registro.historico.push(entrada);
    registro.presente = presente;
    return true;
}

function normalizarPresencaRegistro(registro) {
    if (!registro.historico) {
        registro.historico = [{
            presente: Boolean(registro.presente),
            timestamp: registro.timestamp || new Date().toISOString(),
            justificativa: registro.justificativa || ""
        }];
    }
    const ultimo = getUltimoHistoricoRegistro(registro);
    if (ultimo) registro.presente = ultimo.presente;
    return registro;
}

function getPresencas() {
    const presencas = getData("presencas");
    let mudou = false;
    presencas.forEach(registro => {
        if (!Array.isArray(registro.historico)) {
            normalizarPresencaRegistro(registro);
            mudou = true;
        }
    });
    if (mudou) setData("presencas", presencas);
    return presencas;
}

/* ================================== SALAS ===================================== */
function criarSala() {
    /* Pega o elemento input com id nomeSala */
    const nome = document.getElementById("nomeSala").value.trim();

    /* Verifica se o nome que foi inserido é válido */
    if (!nome) return alert("Digite um nome válido!");

    /* cria a constante e armazena os dados da local Storage*/
    const salas = getData("salas");
    /* Alimenta o Array de salas com o novo registro */
    salas.push({ id: Date.now(), nome });

    /* Inclui no local Storage o novo valor substituindo o antigo */
    setData("salas", salas);

    /* Atualiza o select do cadastro alunos */
    atualizarSelectSala();
    /* Atualiza o select do registro de chamada */
    atualizarFiltroSala();
}

/* ======================== SELECTS ====================================== */
function atualizarSelectSala() {
    /* cria a constante e salva o valor buscado na local Storage */
    const salas = getData("salas");
    /* Pega o select com id selectSala */
    const select = document.getElementById("selectSala");
    if (!select) return;

    /* inclui o HTML option dentro do select */
    select.innerHTML = `<option value="" selected disabled>Selecione uma sala</option>`;
    /* inclui um option para cada elemento do local Storage */
    salas.forEach(element => {
        select.innerHTML += `<option value="${element.id}">${element.nome}</option>`
    });
}

function atualizarFiltroSala() {
    /* cria a constante e salva o valor buscado na local Storage */
    const salas = getData("salas");
    /* Pega o select com id filtroSala */
    const select = document.getElementById("filtroSala");
    if (!select) return;

    /* inclui o HTML option dentro do select */
    select.innerHTML = `<option value="" selected disabled>Selecione uma sala</option>`;
    /* inclui um option para cada elemento do local Storage */
    salas.forEach(element => {
        select.innerHTML += `<option value="${element.id}">${element.nome}</option>`
    });
}
/* ========================== ALUNO ======================================= */
function cadastrarAlunos() {
    /* pega elemento valor do input com id nomeAluno */
    const nome = document.getElementById("nomeAluno").value;
    /* pega elemento valor do select com id selectSala */
    const selectId = document.getElementById("selectSala").value;

    /* verifica se o nome foi preenchido corretamente */
    if (!nome.trim()) return alert("Digite um nome válido");

    /* Verificar se a sala foi selecionada */
    if (!selectId) return alert("A sala deve ser solicitada");

    /* cria constante que guarda valores do local Storage */
    const alunos = getData("alunos");

    /* inclui no array os dados do novo aluno registrado */
    alunos.push({ id: Date.now(), nome, selectId });

    /* Atualiza os dados da local Storage */
    setData("alunos", alunos);

    /* função que atualiza a lista de alunos */
    listarAlunos();
}

function listarAlunos() {
    /* busca dados do local Storage dos alunos */
    const alunos = getData("alunos");
    /* busca dados do local Storage das salas */
    const salas = getData("salas");
    /* busca elemento ul com id listaAlunos */
    const lista = document.getElementById("listaAlunos");
    if (!lista) return;

    /* limpa HTML dentro da lista */
    lista.innerHTML = ``;
    /* constrói a lista com os dados do local Storage */
    alunos.forEach(a => {
        const sala = salas.find(s => s.id == a.selectId);
        lista.innerHTML += `
            <li class="list-group-item">
                ${a.nome}
                <span class="badge bg-secondary">${sala?.nome || 'sem sala'}</span>
            </li>
        `;
    });
}

/* ============================== CHAMADAS ==================================== */
function carregarChamada() {
    /* busca dados do local Storage dos alunos */
    const alunos = getData("alunos");
    /* busca dados do local Storage das presenças */
    let presencas = getPresencas();

    /* busca elemento select com id filtroSala */
    const salaId = document.getElementById("filtroSala").value;
    /* busca elemento input com id dataChamada */
    const data = document.getElementById("dataChamada").value;
    /* busca elemento div com id chamada */
    const container = document.getElementById("chamada");
    const infoJustificativa = document.getElementById("infoJustificativa");
    const justificativaField = document.getElementById("justificativaChamada");

    /* verifica se a sala não foi selecionada */
    if (!salaId) return alert("Preencha qual é a sala");
    /* verifica se a data foi preencida */
    if (!data) return alert("Preencha a data da chamada");

    const exigenciaJustificativa = isDataPassada(data);
    window.chamadaPrecisaJustificativa = exigenciaJustificativa;

    if (infoJustificativa && justificativaField) {
        if (exigenciaJustificativa) {
            infoJustificativa.classList.remove("d-none");
            justificativaField.classList.remove("d-none");
            justificativaField.value = "";
        } else {
            infoJustificativa.classList.add("d-none");
            justificativaField.classList.add("d-none");
            justificativaField.value = "";
        }
    }

    /* Filtra o array alunos com os dados dos alunos que possuem selectId igual ao salaId */
    const alunosSala = alunos.filter(a => String(a.selectId) === String(salaId));

    if (alunosSala.length === 0) {
        return alert("Nenhum aluno cadastrado para esta sala!");
    }

    container.innerHTML = ``;

    alunosSala.forEach(a => {
        let registro = presencas.find(p => p.alunoId === a.id && p.data === data);

        if (!registro) {
            registro = {
                alunoId: a.id,
                salaId,
                data,
                historico: []
            };
            adicionarHistoricoPresenca(registro, false, "Registro inicial de ausência");
            presencas.push(registro);
        }

        const presenteAtual = getPresencaAtual(registro);
        const checked = presenteAtual ? "checked" : "";
        const classe = presenteAtual ? "presente" : "ausente";

        container.innerHTML += `
            <div class="d-flex justify-content-between align-items-center border p-2 mb-2 rounded ${classe}">
                ${a.nome}
                <input type="checkbox" ${checked} onchange="marcarPresenca(${a.id}, this, ${salaId})">
            </div>
        `;
    });

    setData("presencas", presencas);
}

/* ============================= PRESENÇA ===================================*/

function marcarPresenca(alunoId, checkbox, salaId){
    /* cria constante e pega o elemento com id dataChamada */
    const data = document.getElementById("dataChamada").value;
    const justificativaField = document.getElementById("justificativaChamada");

    /* cria variável local e pega os dados das presenças no local Storage */
    let presencas = getPresencas();

    /* busca as presenças existentes para o aluno na determinada data */
    let existente = presencas.find(p => p.alunoId == alunoId && p.data == data);
    const alteracao = existente ? getPresencaAtual(existente) !== checkbox.checked : true;

    if (window.chamadaPrecisaJustificativa && alteracao) {
        const justificativa = justificativaField?.value.trim() || "";
        if (!justificativa) {
            alert("Para alterar presença após o dia da chamada, informe uma justificativa.");
            checkbox.checked = !checkbox.checked;
            return;
        }
        if (!existente) {
            existente = {
                alunoId,
                salaId,
                data,
                historico: []
            };
            presencas.push(existente);
        }
        adicionarHistoricoPresenca(existente, checkbox.checked, justificativa);
    } else {
        if (!existente) {
            existente = {
                alunoId,
                salaId,
                data,
                historico: []
            };
            presencas.push(existente);
        }
        adicionarHistoricoPresenca(existente, checkbox.checked, "");
    }

    console.log(`Marcando presença: alunoId=${alunoId}, data=${data}, salaId=${salaId}, checked=${checkbox.checked}`);

    /* Atualizar presenças no local Storage */
    setData("presencas", presencas);

    /* pegando elementos parentes ao passado no paramentro */
    const linha = checkbox.parentElement;
    /* Remoção da classe com o nome presente e ausente */
    linha.classList.remove("presente", "ausente");
    /* adiciona a classe baseada na presença ou não */
    linha.classList.add(checkbox.checked ? "presente" : "ausente");

}

/* ============================ SALVAR PRESENÇAS =================================== */
function salvarPresencas() {
    const presencas = getPresencas();
    console.log("Salvando presenças:", presencas);
    alert("✅ Chamada salva com sucesso!\n\nAcesse a Página Inicial para visualizar o histórico de presença.");
    carregarHistoricoPresenca();
    renderizarGraficoPresenca();
    renderizarEstatisticasAlunos();
    renderizarRelatorioSalas();
}



/* ============================ HISTÓRICO ===================================*/

function carregarHistoricoPresenca() {
    const presencas = getPresencas();
    const alunos = getData("alunos");
    const salas = getData("salas");
    const container = document.getElementById("historicoPresenca");
    
    if (!container) return;
    
    // Agrupa presenças por data e sala
    const historicoGrupado = {};
    presencas.forEach(p => {
        const chave = `${p.data}-${p.salaId || 'sem-sala'}`;
        if (!historicoGrupado[chave]) {
            historicoGrupado[chave] = {
                data: p.data,
                salaId: p.salaId,
                registros: []
            };
        }
        normalizarPresencaRegistro(p);
        historicoGrupado[chave].registros.push(p);
    });
    
    container.innerHTML = '';
    
    // Ordena as datas em ordem decrescente
    const chaves = Object.keys(historicoGrupado).sort((a, b) => {
        const dataA = historicoGrupado[a].data;
        const dataB = historicoGrupado[b].data;
        return dataB.localeCompare(dataA);
    });
    
    if (chaves.length === 0) {
        container.innerHTML = '<p class="text-muted">Nenhum registro de presença encontrado.</p>';
        return;
    }
    
    chaves.forEach(chave => {
        const { data, salaId, registros } = historicoGrupado[chave];
        const dataBR = new Date(data + 'T00:00:00').toLocaleDateString('pt-BR');
        const sala = salas.find(s => s.id == salaId);
        const nomeSala = sala?.nome || 'Sem sala';
        
        // Encontra todos os alunos dessa sala
        const alunosDaSala = alunos.filter(a => a.selectId == salaId);
        
        let html = `<div class="card shadow-sm p-3 mb-3">
            <h6>📅 ${dataBR} - ${nomeSala}</h6>
            <div>`;
        
        alunosDaSala.forEach(aluno => {
            const registro = registros.find(r => r.alunoId == aluno.id);
            const presente = getPresencaAtual(registro);
            const cor = presente ? 'bg-success' : 'bg-danger';
            const status = presente ? '✓ Presente' : '✗ Ausente';
            
            html += `
                <div class="${cor} text-white p-2 mb-2 rounded d-flex justify-content-between align-items-center">
                    <strong>${aluno.nome}</strong>
                    <span>${status}</span>
                </div>
            `;
        });
        
        html += '</div></div>';
        container.innerHTML += html;
    });
};

function atualizarSelectSalaEstatisticas() {
    const salas = getData("salas");
    const select = document.getElementById("selectSalaEstatisticas");
    if (!select) return;

    select.innerHTML = `<option value="">Todas as salas</option>`;

    salas.forEach(sala => {
        select.innerHTML += `<option value="${sala.id}">${sala.nome}</option>`;
    });
}

function renderizarEstatisticasAlunos() {
    const presencas = getPresencas();
    const alunos = getData("alunos");
    const selectSala = document.getElementById("selectSalaEstatisticas");
    const salaId = selectSala?.value || "";
    const container = document.getElementById("estatisticasAlunos");

    if (!container) return;

    const alunosFiltrados = salaId ? alunos.filter(aluno => String(aluno.selectId) === String(salaId)) : alunos;

    if (alunosFiltrados.length === 0) {
        container.innerHTML = '<p class="text-muted">Nenhum aluno encontrado para esta sala.</p>';
        return;
    }

    let html = '';

    alunosFiltrados.forEach(aluno => {
        const registros = presencas.filter(r => r.alunoId == aluno.id);
        const presentes = registros.filter(r => getPresencaAtual(r) === true).length;
        const ausentes = registros.filter(r => getPresencaAtual(r) === false).length;
        const total = registros.length;
        const porcentagem = total > 0 ? Math.round((presentes / total) * 100) : 0;
        const datasPresentes = registros
            .filter(r => getPresencaAtual(r) === true)
            .map(r => r.data)
            .sort((a, b) => b.localeCompare(a));
        const ultimoDiaPresente = datasPresentes.length > 0
            ? new Date(datasPresentes[0] + 'T00:00:00').toLocaleDateString('pt-BR')
            : 'Nenhum registro';

        console.log(`Aluno: ${aluno.nome}, Registros: ${total}, Presentes: ${presentes}, Ausentes: ${ausentes}`);

        html += `
            <div class="card shadow-sm p-3 mb-3">
                <div class="d-flex justify-content-between align-items-start gap-3 mb-2 flex-wrap">
                    <div>
                        <h6 class="mb-1">${aluno.nome}</h6>
                        <p class="mb-0 text-muted">Total de registros: ${total}</p>
                    </div>
                    <span class="badge bg-secondary">${porcentagem}%</span>
                </div>
                <div class="d-flex justify-content-between flex-wrap gap-3 mt-2">
                    <div><strong>Faltas:</strong> ${ausentes}</div>
                    <div><strong>Último dia presente:</strong> ${ultimoDiaPresente}</div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function calcularDadosAluno(aluno, presencas) {
    const registros = presencas.filter(r => r.alunoId == aluno.id);
    const presentes = registros.filter(r => getPresencaAtual(r) === true).length;
    const ausentes = registros.filter(r => getPresencaAtual(r) === false).length;
    const total = registros.length;
    const porcentagem = total > 0 ? Math.round((presentes / total) * 100) : 0;
    const datasPresentes = registros
        .filter(r => getPresencaAtual(r) === true)
        .map(r => r.data)
        .sort((a, b) => b.localeCompare(a));
    const ultimoDiaPresente = datasPresentes.length > 0
        ? new Date(datasPresentes[0] + 'T00:00:00').toLocaleDateString('pt-BR')
        : 'Nenhum registro';

    return { presentes, ausentes, total, porcentagem, ultimoDiaPresente };
}

function renderizarRelatorioSalas() {
    const presencas = getPresencas();
    const alunos = getData("alunos");
    const salas = getData("salas");
    const container = document.getElementById("relatorioSalas");
    if (!container) return;

    if (salas.length === 0) {
        container.innerHTML = '<p class="text-muted">Nenhuma sala cadastrada.</p>';
        return;
    }

    let html = '';

    salas.forEach(sala => {
        const alunosSala = alunos.filter(a => a.selectId == sala.id);
        const presencasSala = presencas.filter(p => p.salaId == sala.id);
        const datasUnicas = [...new Set(presencasSala.map(p => p.data))];
        const registrosEsperados = alunosSala.length * datasUnicas.length;
        const totalPresentes = presencasSala.filter(p => getPresencaAtual(p) === true).length;
        const mediaGeral = registrosEsperados > 0 ? Math.round((totalPresentes / registrosEsperados) * 100) : 0;

        let rankingHtml = '<p class="text-muted">Nenhum aluno cadastrado nesta sala.</p>';

        if (alunosSala.length > 0) {
            const ranking = alunosSala.map(aluno => {
                const dados = calcularDadosAluno(aluno, presencas);
                return { nome: aluno.nome, ...dados };
            })
            .sort((a, b) => b.porcentagem - a.porcentagem || a.ausentes - b.ausentes);

            rankingHtml = '<div class="list-group">';
            ranking.forEach((item, index) => {
                rankingHtml += `
                    <div class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <strong>${index + 1}. ${item.nome}</strong>
                            <div class="text-muted">Faltas: ${item.ausentes}</div>
                        </div>
                        <span class="badge bg-primary rounded-pill">${item.porcentagem}%</span>
                    </div>
                `;
            });
            rankingHtml += '</div>';
        }

        html += `
            <div class="card shadow-sm p-3 mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                    <div>
                        <h6 class="mb-1">Sala: ${sala.nome}</h6>
                        <p class="mb-0 text-muted">Média geral da turma: <strong>${mediaGeral}%</strong></p>
                        <p class="mb-0 text-muted">Dias considerados: <strong>${datasUnicas.length}</strong></p>
                    </div>
                </div>
                <div>
                    <h6 class="mb-2">Ranking de frequência</h6>
                    ${rankingHtml}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/* ============================ APAGAR ALUNOS =================================== */

function apagarTodosAlunos() {
    if (!confirm("Tem certeza que deseja apagar TODOS os alunos? Esta ação não pode ser desfeita!")) return;

    setData("alunos", []);
    setData("presencas", []);
    listarAlunos();
    carregarHistoricoPresenca();
    renderizarGraficoPresenca();
    renderizarEstatisticasAlunos();
    renderizarRelatorioSalas();
    alert("🗑️ Todos os alunos foram apagados com sucesso!");
}

function apagarTodasSalas() {
    if (!confirm("Tem certeza que deseja apagar TODAS as salas? Esta ação não pode ser desfeita!")) return;

    setData("salas", []);
    atualizarSelectSala();
    atualizarFiltroSala();
    atualizarSelectSalaEstatisticas();
    carregarHistoricoPresenca();
    renderizarGraficoPresenca();
    renderizarEstatisticasAlunos();
    renderizarRelatorioSalas();
    alert("🗑️ Todas as salas foram apagadas com sucesso!");
}

/* ============================ APAGAR HISTÓRICO =================================== */

function apagarHistorico() {
    if (!confirm("Tem certeza que deseja apagar TODO o histórico de presença? Esta ação não pode ser desfeita!")) return;
    
    setData("presencas", []);
    carregarHistoricoPresenca();
    renderizarGraficoPresenca();
    renderizarEstatisticasAlunos();
    renderizarRelatorioSalas();
    alert("✏️ Histórico de presença apagado com sucesso!");
}

/* ============================ GRÁFICO ======================================== */

function renderizarGraficoPresenca() {
    const presencas = getPresencas();
    const alunos = getData("alunos");
    const salas = getData("salas");
    const canvas = document.getElementById("graficoPresenca");
    
    if (!canvas) return;
    
    // Calcula estatísticas por sala
    const estatisticas = {};
    
    salas.forEach(sala => {
        const alunosSala = alunos.filter(a => a.selectId == sala.id);
        const presencasSala = presencas.filter(p => p.salaId == sala.id);
        
        if (alunosSala.length > 0) {
            const presentes = presencasSala.filter(p => getPresencaAtual(p) === true).length;
            const datasUnicas = [...new Set(presencasSala.map(p => p.data))];
            const registrosEsperados = alunosSala.length * datasUnicas.length;
            const porcentagem = registrosEsperados > 0 ? (presentes / registrosEsperados) * 100 : 0;
            estatisticas[sala.nome] = {
                presentes,
                total: alunosSala.length,
                porcentagem: Math.round(porcentagem)
            };
        }
    });
    
    const nomes = Object.keys(estatisticas);
    const porcentagens = nomes.map(nome => estatisticas[nome].porcentagem);
    
    // apaga o grafico anterior se existir
    if (window.graficoAtual) {
        window.graficoAtual.destroy();
    }
    
    // Cria novo grafico
    if (nomes.length > 0) {
        window.graficoAtual = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: nomes,
                datasets: [{
                    label: 'Taxa de Presença (%)',
                    data: porcentagens,
                    backgroundColor: [
                        '#667eea',
                        '#764ba2',
                        '#11998e',
                        '#38ef7d',
                        '#eb3349'
                    ],
                    borderColor: [
                        '#667eea',
                        '#764ba2',
                        '#11998e',
                        '#38ef7d',
                        '#eb3349'
                    ],
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    } else {
        canvas.parentElement.innerHTML = '<p class="text-muted text-center mt-3">Nenhum dado de presença para exibir.</p>';
    }
}

/* ============================ DEBUG =================================== */

function verificarDados() {
    const presencas = getData("presencas");
    const alunos = getData("alunos");
    const salas = getData("salas");

    console.log("Dados salvos:");
    console.log("Presenças:", presencas);
    console.log("Alunos:", alunos);
    console.log("Salas:", salas);
}

/* ============================ INIT ======================================== */
atualizarSelectSala();
atualizarFiltroSala();
atualizarSelectSalaEstatisticas();
listarAlunos();
carregarHistoricoPresenca();
renderizarGraficoPresenca();
renderizarEstatisticasAlunos();
renderizarRelatorioSalas();