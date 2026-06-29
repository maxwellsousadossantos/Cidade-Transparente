// ==================== STATE ====================
const sliders = ['saude', 'educacao', 'seguranca', 'infra', 'meioambiente', 'cultura'];
let popularidade = 80;
let turno = 1;
let turnoNoMandato = 1;
let mandatoNum = 1;
let eventoAtual = null;
let historico = [];
let turnos_saude_alto = 0;
let reeleito = false;
let processandoTurno = false; // Flag para evitar cliques duplos

let indicadores = { saude: 60, educacao: 55, seguranca: 50, infra: 45, meioambiente: 40, cultura: 35 };

const badgeEarned = new Set();

// ==================== ACESSIBILIDADE ====================
// Captura Escape para fechar modal
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('modal-overlay');
        if (modal && modal.classList.contains('show')) {
            modal.classList.remove('show');
        }
    }
});

// Retorna foco para o modal quando aberto
function abrirModal() {
    const modal = document.getElementById('modal-overlay');
    modal.classList.add('show');
    setTimeout(() => {
        const firstButton = modal.querySelector('button');
        if (firstButton) firstButton.focus();
    }, 100);
}

// ==================== EVENTOS ====================
const eventos = [
    {
        titulo: "PANDEMIA VIRAL", desc: "Um surto de doença se alastra pela cidade. O sistema de saúde precisa de reforço urgente!",
        tag: "Crise de Saúde", cor: "linear-gradient(135deg, #7f1d1d, #991b1b)", icon: "🦠",
        alvo: "saude", min: 35,
        hint: "Invista pelo menos R$ 35M em Saúde para conter a pandemia."
    },
    {
        titulo: "GRANDES OBRAS", desc: "A cidade ganhou verbas federais, mas precisa de contrapartida. Invista em infraestrutura!",
        tag: "Oportunidade", cor: "linear-gradient(135deg, #1c1917, #292524)", icon: "🏗️",
        alvo: "infra", min: 30,
        hint: "Pelo menos R$ 30M em Infraestrutura para garantir a contrapartida."
    },
    {
        titulo: "CRISE ECONÔMICA", desc: "A arrecadação caiu. Gaste com sabedoria — déficit agora pode ser fatal!",
        tag: "Alerta Fiscal", cor: "linear-gradient(135deg, #422006, #451a03)", icon: "📉",
        alvo: "total", max: 85,
        hint: "Não ultrapasse R$ 85M de gastos totais para manter o equilíbrio."
    },
    {
        titulo: "PISO DA EDUCAÇÃO", desc: "Uma lei federal entrou em vigor. Educação precisa de no mínimo 25% do orçamento!",
        tag: "Obrigação Legal", cor: "linear-gradient(135deg, #1e1b4b, #312e81)", icon: "📚",
        alvo: "educacao", min: 25,
        hint: "A lei exige no mínimo R$ 25M (25%) em Educação."
    },
    {
        titulo: "ONDA DE VIOLÊNCIA", desc: "Os índices de criminalidade subiram. A população exige mais segurança.",
        tag: "Crise de Segurança", cor: "linear-gradient(135deg, #064e3b, #065f46)", icon: "⚠️",
        alvo: "seguranca", min: 30,
        hint: "Destine pelo menos R$ 30M à Segurança para tranquilizar a população."
    },
    {
        titulo: "FESTIVAL CULTURAL", desc: "Um evento cultural atrairá turistas. Melhore a infraestrutura da cidade!",
        tag: "Oportunidade", cor: "linear-gradient(135deg, #4a1d96, #5b21b6)", icon: "🎭",
        alvo: "infra", min: 25,
        hint: "Invista ao menos R$ 25M em Infraestrutura para o evento."
    },
    {
        titulo: "CRISE AMBIENTAL", desc: "Poluição e desmatamento ameaçam a qualidade de vida da cidade. A população exige ação!",
        tag: "Crise Ambiental", cor: "linear-gradient(135deg, #064e3b, #065f46)", icon: "🌿",
        alvo: "meioambiente", min: 15,
        hint: "Invista ao menos R$ 15M em Meio Ambiente para conter a crise ecológica."
    },
    {
        titulo: "SEMANA DA CULTURA", desc: "Uma grande semana cultural está sendo planejada. A cidade precisa apoiar os artistas locais!",
        tag: "Oportunidade Cultural", cor: "linear-gradient(135deg, #3b0764, #4c1d95)", icon: "🎨",
        alvo: "cultura", min: 12,
        hint: "Destine ao menos R$ 12M à Cultura para garantir o sucesso do evento."
    },
];

// ==================== CHART ====================
const ctx = document.getElementById('impactChart').getContext('2d');
const myChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['T1'],
        datasets: [{
            label: 'Aprovação',
            data: [80],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.08)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#3b82f6',
            pointBorderColor: '#fff',
            pointBorderWidth: 1.5,
            pointRadius: 4
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: { label: ctx => ` ${ctx.raw}% de aprovação` }
            }
        },
        scales: {
            y: {
                min: 0, max: 100,
                grid: { color: 'rgba(255,255,255,0.04)' },
                ticks: { color: '#64748b', font: { size: 10 }, callback: v => v+'%' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#64748b', font: { size: 10 } }
            }
        }
    }
});

// ==================== SLIDERS ====================
function updateSliders() {
    let total = 0;
    sliders.forEach(s => {
        const val = parseInt(document.getElementById(`inv-${s}`).value);
        document.getElementById(`val-${s}`).innerText = val + 'M';
        total += val;
    });

    const saldo = 100 - total;
    const saldoEl = document.getElementById('saldo-val');
    const badgeEl = document.getElementById('saldo-badge');
    saldoEl.innerText = `R$ ${saldo}M`;

    if (saldo < 0) {
        saldoEl.className = 'font-mono font-bold text-red-400 text-sm';
        badgeEl.style.borderColor = 'rgba(239,68,68,0.4)';
        saldoEl.setAttribute('aria-label', `Saldo negativo: R$ ${saldo}M. Orçamento desequilibrado!`);
    } else if (saldo === 0) {
        saldoEl.className = 'font-mono font-bold text-green-400 text-sm';
        badgeEl.style.borderColor = 'rgba(34,197,94,0.4)';
        saldoEl.setAttribute('aria-label', `Saldo zerado: orçamento perfeitamente equilibrado`);
    } else {
        saldoEl.className = 'font-mono font-bold text-blue-400 text-sm';
        badgeEl.style.borderColor = '';
        saldoEl.setAttribute('aria-label', `Saldo disponível: R$ ${saldo}M`);
    }

    const pct = Math.min(total, 100);
    const bar = document.getElementById('total-bar');
    bar.style.width = pct + '%';
    bar.style.background = total > 100 ? '#ef4444' : total === 100 ? '#22c55e' : '#3b82f6';
    bar.setAttribute('aria-valuenow', total);
    bar.setAttribute('aria-label', `Total alocado: ${total}M de 100M`);

    document.getElementById('total-display').innerText = `${total}M / 100M`;
    document.getElementById('budget-display').innerText = `R$ ${100 - total}M`;

    // Mostrar ícones de mínimo para evento atual
    sliders.forEach(s => {
        const icon = document.getElementById(`min-${s}-icon`);
        if (icon) {
            if (eventoAtual && eventoAtual.alvo === s && eventoAtual.min) {
                icon.classList.remove('hidden');
            } else {
                icon.classList.add('hidden');
            }
        }
    });

    return total;
}

sliders.forEach(s => document.getElementById(`inv-${s}`).addEventListener('input', updateSliders));

// ==================== TURNO ====================
function proximoTurno() {
    // Proteção contra cliques duplos
    if (processandoTurno) return;
    processandoTurno = true;
    
    const btnNext = document.getElementById('btn-next');
    if (btnNext) {
        btnNext.disabled = true;
        btnNext.style.opacity = '0.6';
    }

    const total = updateSliders();
    const saude = parseInt(document.getElementById('inv-saude').value);
    const educ  = parseInt(document.getElementById('inv-educacao').value);
    const seg   = parseInt(document.getElementById('inv-seguranca').value);
    const infra = parseInt(document.getElementById('inv-infra').value);
    const meio  = parseInt(document.getElementById('inv-meioambiente').value);
    const cult  = parseInt(document.getElementById('inv-cultura').value);

    let deltaPopularidade = 0;

    // Déficit
    if (total > 100) {
        deltaPopularidade -= 15;
        mostrarNotificacao("⛔ Déficit detectado! Você gastou mais do que arrecadou.", "red");
    }

    // Bônus por investimento equilibrado
    const menorGasto = Math.min(saude, educ, seg, infra);
    if (menorGasto >= 15) {
        deltaPopularidade += 5;
    }

    // Verifica evento
    let eventoSucesso = false;
    if (eventoAtual) {
        let valAlvo = total;
        if (eventoAtual.alvo !== 'total') {
            valAlvo = parseInt(document.getElementById(`inv-${eventoAtual.alvo}`).value);
        }
        const aprovado = eventoAtual.min ? valAlvo >= eventoAtual.min
                       : eventoAtual.max ? valAlvo <= eventoAtual.max : true;

        if (!aprovado) {
            deltaPopularidade -= 20;
            mostrarNotificacao(`❌ Você ignorou: ${eventoAtual.titulo}. Popularidade caiu!`, "red");
        } else {
            deltaPopularidade += 12;
            eventoSucesso = true;
            mostrarNotificacao(`✅ Evento resolvido! +12% aprovação`, "green");
        }
    }

    // Efeito natural dos investimentos nos indicadores
    indicadores.saude  = Math.min(100, Math.max(0, indicadores.saude  + (saude  > 20 ? (saude  - 20) * 0.5 : -5)));
    indicadores.educacao = Math.min(100, Math.max(0, indicadores.educacao + (educ > 20 ? (educ - 20) * 0.5 : -5)));
    indicadores.seguranca = Math.min(100, Math.max(0, indicadores.seguranca + (seg > 20 ? (seg - 20) * 0.5 : -5)));
    indicadores.infra  = Math.min(100, Math.max(0, indicadores.infra  + (infra > 20 ? (infra  - 20) * 0.5 : -5)));
    indicadores.meioambiente = Math.min(100, Math.max(0, indicadores.meioambiente + (meio > 8 ? (meio - 8) * 0.8 : -5)));
    indicadores.cultura = Math.min(100, Math.max(0, indicadores.cultura + (cult > 8 ? (cult - 8) * 0.8 : -5)));

    // Impacto dos indicadores na popularidade
    const idh = calcIDH();
    if (idh > 0.7) deltaPopularidade += 3;
    if (idh > 0.8) deltaPopularidade += 5;

    // Atualizar barras de indicadores
    atualizarIndicadores();

    // Badge saúde alto
    if (saude >= 40) turnos_saude_alto++;
    if (turnos_saude_alto >= 2) conquistar('badge-5', 'bg-red-600');

    // Conquistas
    conquistar('badge-1', 'bg-slate-600'); // primeiro turno sempre
    if (total === 100) conquistar('badge-2', 'bg-emerald-600');
    if (educ > 40) conquistar('badge-3', 'bg-blue-600');
    if (seg >= 35) conquistar('badge-6', 'bg-emerald-700');

    // Aplicar popularidade
    popularidade = Math.min(100, Math.max(0, popularidade + deltaPopularidade));
    if (popularidade >= 90) conquistar('badge-4', 'bg-pink-600');
    if (calcIDH() >= 0.80) conquistar('badge-8', 'bg-yellow-500');

    document.getElementById('pop-display').innerText = `${Math.round(popularidade)}%`;
    document.getElementById('pop-display').className = popularidade >= 60 ? 'font-bold text-green-400 text-sm'
        : popularidade >= 40 ? 'font-bold text-yellow-400 text-sm' : 'font-bold text-red-400 text-sm';
    document.getElementById('pop-display').setAttribute('aria-label', `Aprovação: ${Math.round(popularidade)}%`);

    // Guardar histórico
    historico.push({ turno: turnoNoMandato, saude, educ, seg, infra, meio, cult, total, popularidade: Math.round(popularidade) });

    // Atualizar gráfico
    myChart.data.labels.push(`T${turnoNoMandato + 1}`);
    myChart.data.datasets[0].data.push(Math.round(popularidade));
    myChart.update();

    turnoNoMandato++;
    turno++;

    // Atualizar pips
    atualizarPips();
    document.getElementById('turno-display').innerText = `${turnoNoMandato} / 4`;
    document.getElementById('turno-sub').innerText = turnoNoMandato;

    // Feedback contextual
    gerarFeedback(saude, educ, seg, infra, total, deltaPopularidade, eventoSucesso, total > 100 || (eventoAtual && !eventoSucesso));

    // Fim de mandato?
    if (turnoNoMandato > 4) {
        setTimeout(() => mostrarFimMandato(), 800);
    } else {
        lancarNovoEvento();
    }

    // Re-habilitar botão após processamento
    setTimeout(() => {
        if (btnNext) {
            btnNext.disabled = false;
            btnNext.style.opacity = '1';
        }
        processandoTurno = false;
    }, 500);
}

function calcIDH() {
    const media = (indicadores.saude + indicadores.educacao + indicadores.infra + indicadores.meioambiente * 0.5 + indicadores.cultura * 0.5) / 4;
    return Math.round(media) / 100;
}

function atualizarIndicadores() {
    ['saude', 'educacao', 'seguranca', 'infra'].forEach(k => {
        const v = Math.round(indicadores[k]);
        const nameMap = { saude: 'saude', educacao: 'educ', seguranca: 'seg', infra: 'infra' };
        const id = nameMap[k];
        const el = document.getElementById(`ind-${id}-val`);
        const bar = document.getElementById(`ind-${id}-bar`);
        if (el) el.innerText = v + '%';
        if (bar) bar.style.width = v + '%';
    });

    // Meio Ambiente
    const vMeio = Math.round(indicadores.meioambiente);
    const elMeio = document.getElementById('ind-meioambiente-val');
    const barMeio = document.getElementById('ind-meioambiente-bar');
    if (elMeio) elMeio.innerText = vMeio + '%';
    if (barMeio) barMeio.style.width = vMeio + '%';

    // Cultura
    const vCult = Math.round(indicadores.cultura);
    const elCult = document.getElementById('ind-cultura-val');
    const barCult = document.getElementById('ind-cultura-bar');
    if (elCult) elCult.innerText = vCult + '%';
    if (barCult) barCult.style.width = vCult + '%';

    const idh = calcIDH();
    document.getElementById('ind-idh-val').innerText = idh.toFixed(2);
    document.getElementById('ind-idh-bar').style.width = (idh * 100) + '%';
}

function atualizarPips() {
    const pips = document.getElementById('mandate-pips').children;
    for (let i = 0; i < pips.length; i++) {
        pips[i].className = 'mandate-pip';
        if (i < turnoNoMandato - 1) pips[i].classList.add('done');
        else if (i === turnoNoMandato - 1) pips[i].classList.add('current');
        else pips[i].classList.add('todo');
    }
}

function conquistar(id, cor) {
    if (badgeEarned.has(id)) return;
    badgeEarned.add(id);
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('bg-slate-800', 'opacity-40');
    el.classList.add(cor, 'opacity-100', 'badge-earned');
    el.querySelector('i').style.color = 'white';
    el.setAttribute('aria-label', el.title + ' - Desbloqueada!');
    mostrarNotificacao(`🏅 Conquista desbloqueada!`, 'yellow');
}

// ==================== EVENTOS ====================
function lancarNovoEvento() {
    eventoAtual = eventos[Math.floor(Math.random() * eventos.length)];
    const area = document.getElementById('event-area');
    area.style.animation = 'none';
    setTimeout(() => {
        area.style.animation = '';
        area.style.background = eventoAtual.cor;
    }, 10);

    document.getElementById('event-title').innerText = eventoAtual.titulo;
    document.getElementById('event-desc').innerText = eventoAtual.desc;
    document.getElementById('event-tag').innerText = eventoAtual.tag;
    document.getElementById('event-icon-bg').innerText = eventoAtual.icon;

    const hintEl = document.getElementById('event-hint');
    if (eventoAtual.hint) {
        hintEl.classList.remove('hidden');
        document.getElementById('event-hint-text').innerText = eventoAtual.hint;
    } else {
        hintEl.classList.add('hidden');
    }

    updateSliders();
}

// ==================== FIM DE MANDATO ====================
function mostrarFimMandato() {
    const nota = popularidade >= 70 ? '🏆' : popularidade >= 50 ? '📊' : '😟';
    const titulo = popularidade >= 70 ? 'Mandato Exemplar!' : popularidade >= 50 ? 'Gestão Regular' : 'Mandato Criticado';
    const desc = popularidade >= 70 ? 'A cidade cresceu e o povo reconhece seu trabalho. Parabéns!'
        : popularidade >= 50 ? 'Algumas áreas precisam de mais atenção no próximo mandato.'
        : 'A população está insatisfeita com a gestão. Reveja suas prioridades.';

    document.getElementById('modal-icon').innerText = nota;
    document.getElementById('modal-title').innerText = titulo;
    document.getElementById('modal-desc').innerText = desc;

    const stats = document.getElementById('modal-stats');
    stats.innerHTML = `
        <div class="p-3 rounded-xl bg-white/5 text-center">
            <p class="text-xs text-slate-400">Aprovação Final</p>
            <p class="text-xl font-bold text-blue-400">${Math.round(popularidade)}%</p>
        </div>
        <div class="p-3 rounded-xl bg-white/5 text-center">
            <p class="text-xs text-slate-400">IDH Alcançado</p>
            <p class="text-xl font-bold text-yellow-400">${calcIDH().toFixed(2)}</p>
        </div>
        <div class="p-3 rounded-xl bg-white/5 text-center">
            <p class="text-xs text-slate-400">Conquistas</p>
            <p class="text-xl font-bold text-purple-400">${badgeEarned.size} / 8</p>
        </div>
        <div class="p-3 rounded-xl bg-white/5 text-center">
            <p class="text-xs text-slate-400">Mandato</p>
            <p class="text-xl font-bold text-white">${mandatoNum}º</p>
        </div>
    `;

    abrirModal();
}

function novoMandato() {
    document.getElementById('modal-overlay').classList.remove('show');
    mandatoNum++;
    turnoNoMandato = 1;
    reeleito = true;
    conquistar('badge-7', 'bg-yellow-600');

    // Resetar indicadores e contadores para o novo mandato
    turnos_saude_alto = 0;
    indicadores = { saude: 60, educacao: 55, seguranca: 50, infra: 45, meioambiente: 40, cultura: 35 };
    atualizarIndicadores();

    document.getElementById('mandato-num').innerText = mandatoNum;
    document.getElementById('turno-display').innerText = `1 / 4`;
    document.getElementById('turno-sub').innerText = '1';

    // Reset pips
    atualizarPips();

    // Reset chart - mantém a aprovação atual como ponto inicial
    myChart.data.labels = ['T1'];
    myChart.data.datasets[0].data = [Math.round(popularidade)];
    myChart.update();

    historico = [];
    lancarNovoEvento();
}

// ==================== TUTOR COM RESPOSTAS PRONTAS ====================

const respostasPerguntas = {
    'transparencia': `A Transparência Fiscal é o princípio que obriga o governo a divulgar publicamente como arrecada e gasta o dinheiro público. No Brasil, a Lei de Responsabilidade Fiscal (LRF) e a Lei de Acesso à Informação (LAI) garantem esse direito ao cidadão. No simulador, cada real que você aloca representa uma decisão que, na vida real, deve ser publicada no Portal da Transparência do município.`,

    'equilibrio': `O Equilíbrio Fiscal significa que o governo não pode gastar mais do que arrecada de forma sistemática. A Lei de Responsabilidade Fiscal (LRF) de 2000 tornou esse princípio obrigatório no Brasil. Déficits contínuos levam ao endividamento público, corte de serviços e até à intervenção do governo federal. No simulador, se seu total ultrapassar R$ 100M, você sofre penalidade de popularidade — assim como acontece na vida real!`,

    'lrf': `A Lei de Responsabilidade Fiscal (LRF), Lei Complementar nº 101/2000, é o principal marco de controle dos gastos públicos no Brasil. Ela estabelece limites para gastos com pessoal (60% da receita para estados e municípios), proíbe déficits sem justificativa e exige relatórios bimestrais de execução orçamentária. Gestores que descumprem a LRF podem responder criminalmente pela Lei de Crimes Fiscais.`,

    'idh': `O IDH (Índice de Desenvolvimento Humano) mede a qualidade de vida de uma população em três dimensões: saúde (expectativa de vida), educação (escolaridade) e renda (PIB per capita). Municípios com maior investimento em saúde e educação tendem a ter IDH mais alto. No Brasil, o IDH municipal varia de 0,418 (Melgaço/PA) a 0,862 (São Caetano do Sul/SP). No simulador, seu IDH reflete diretamente seus investimentos nessas áreas.`
};

const feedbacksPorSituacao = {
    deficit: [
        `⚠️ Déficit detectado! A Lei de Responsabilidade Fiscal (LRF) proíbe que municípios gastem acima da receita sem compensação. Na prática, isso levaria a cortes emergenciais ou empréstimos com juros altos. Revise sua alocação para equilibrar o orçamento.`,
        `⚠️ Gasto acima do limite! A LRF exige que gestores elaborem um plano de corte de despesas quando identificado desequilíbrio fiscal. No simulador, isso reduz sua aprovação — na vida real, poderia resultar em processo por improbidade administrativa.`
    ],
    eventoIgnorado: [
        `O povo não gostou da omissão! Na gestão pública, ignorar crises emergenciais é politicamente custoso. A população espera que o prefeito responda com agilidade às demandas urgentes, especialmente em saúde e segurança.`,
        `Evento não atendido! Gestores que não respondem a crises perdem legitimidade. Lembre-se: o orçamento público existe para servir as necessidades da população, e eventos urgentes exigem readequação das prioridades.`
    ],
    eventoResolvido: [
        `Excelente gestão! Responder bem aos eventos de crise demonstra responsividade, um dos pilares da boa governança. A sociedade reconhece quando o prefeito prioriza o bem-estar coletivo em momentos difíceis.`,
        `Parabéns pela decisão! A alocação correta de recursos em momentos de crise é prevista na LOA (Lei Orçamentária Anual), que pode ser adaptada via créditos adicionais quando surgem demandas emergenciais.`,
        `Crise resolvida com competência! Isso demonstra planejamento e flexibilidade orçamentária — habilidades essenciais para qualquer gestor público responsável.`
    ],
    equilibrado: [
        `Orçamento bem equilibrado! Distribuir recursos entre todas as áreas é a base de um governo eficiente. O PPA (Plano Plurianual) e a LDO (Lei de Diretrizes Orçamentárias) orientam exatamente esse tipo de planejamento integrado.`,
        `Boa distribuição! Investir em todas as áreas simultaneamente potencializa os resultados — saúde e educação, por exemplo, se reforçam mutuamente no desenvolvimento humano da cidade.`
    ],
    saudeAlta: [
        `Alto investimento em saúde! A Constituição de 1988 garante saúde como direito universal e o SUS é financiado por tributos municipais, estaduais e federais. Municípios devem aplicar no mínimo 15% da receita líquida em saúde — você está acima disso!`,
        `Prioridade à saúde! Estudos do IBGE mostram que cada real investido em saúde preventiva economiza até R$ 4 em tratamentos curativos. Uma cidade saudável também tem população mais produtiva e menor absenteísmo escolar.`
    ],
    educacaoAlta: [
        `Forte investimento em educação! O FUNDEB (Fundo de Manutenção da Educação Básica) distribui recursos federais aos municípios justamente para garantir o piso nacional do magistério e a qualidade do ensino. Municípios devem aplicar mínimo de 25% da receita em educação.`,
        `Educação em destaque! A Constituição determina que municípios invistam no mínimo 25% da receita em educação. Esse investimento é o que mais impacta o IDH a longo prazo — cada ano adicional de escolaridade aumenta em ~10% a renda futura do cidadão.`
    ],
    segurancaAlta: [
        `Segurança reforçada! No Brasil, a segurança pública é responsabilidade compartilhada: União cuida da Polícia Federal e Rodoviária, estados das Polícias Civil e Militar, e municípios da Guarda Municipal. Cidades mais seguras atraem investimentos e melhoram a qualidade de vida.`,
        `Bom foco em segurança! A criminalidade reduzida impacta diretamente o desenvolvimento econômico local — empresas preferem instalar-se em cidades com bons índices de segurança pública, gerando emprego e renda.`
    ],
    infraAlta: [
        `Infraestrutura valorizada! O investimento em obras públicas segue a Lei de Licitações (Lei 14.133/2021), que exige transparência nos contratos. Boa infraestrutura reduz custos logísticos, atrai empresas e melhora a mobilidade urbana.`,
        `Infraestrutura em foco! As obras públicas são reguladas pela Lei de Licitações e pelo Estatuto das Cidades. Investimentos em mobilidade e saneamento têm retorno social comprovado — cada R$ 1 em saneamento economiza R$ 4 em saúde pública.`
    ],
    meioambienteAlto: [
        `Excelente investimento ambiental! A Política Nacional do Meio Ambiente (Lei 6.938/1981) e a Lei de Crimes Ambientais orientam a gestão pública. Cidades verdes atraem turismo, reduzem gastos em saúde e melhoram a qualidade de vida.`,
        `Meio Ambiente em destaque! O saneamento básico e a arborização urbana reduzem doenças respiratórias e enchentes. Municípios ambientalmente responsáveis também acessam mais recursos do Fundo Nacional do Meio Ambiente (FNMA).`
    ],
    culturaAlta: [
        `Investimento em Cultura! A Lei Rouanet e o Fundo Nacional de Cultura (FNC) são instrumentos que ampliam o acesso à cultura no Brasil. Municípios que investem em cultura fortalecem identidade local, geram empregos criativos e atraem turismo.`,
        `Cultura valorizada! O Art. 215 da Constituição garante o pleno exercício dos direitos culturais. Equipamentos como bibliotecas, teatros e centros culturais aumentam o IDH e criam alternativas de lazer e educação para toda a população.`
    ],
    idhAlto: [
        `IDH elevado! Isso significa que sua cidade está avançando em saúde, educação e qualidade de vida. Municípios com alto IDH têm menor índice de criminalidade, maior arrecadação tributária e mais atração de investimentos privados.`,
        `Excelente IDH! Cidades com IDH acima de 0,75 são consideradas de alto desenvolvimento humano pelo PNUD (ONU). Isso reflete décadas de políticas públicas consistentes — parabéns pela visão de longo prazo!`
    ],
    geral: [
        `Lembre-se: o orçamento público segue o ciclo LOA → LDO → PPA. A LOA define os gastos anuais, a LDO orienta as prioridades e o PPA estabelece o planejamento de 4 anos — exatamente a duração de um mandato!`,
        `Dica de gestão: o controle social é fundamental. Os Conselhos Municipais (de Saúde, Educação, etc.) têm poder de fiscalizar os gastos públicos e sugerir realocações. Transparência fortalece a democracia!`,
        `Você sabia? O Brasil tem mais de 5.500 municípios. Cada um elabora seu próprio orçamento, mas deve respeitar os limites da LRF e as vinculações constitucionais de saúde (15%) e educação (25%).`,
        `O Tribunal de Contas dos Municípios fiscaliza se os gestores estão cumprindo a LRF e aplicando corretamente os recursos. Um prefeito reprovado nas contas pode ficar inelegível por 8 anos!`
    ]
};

function escolher(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

let typingInterval = null;

function digitarTexto(msg) {
    const bubble = document.getElementById('ai-bubble');
    if (typingInterval) { clearInterval(typingInterval); typingInterval = null; }
    bubble.textContent = '';
    let i = 0;
    let acumulado = '';
    typingInterval = setInterval(() => {
        acumulado += msg[i];
        bubble.textContent = acumulado;
        i++;
        if (i >= msg.length) { clearInterval(typingInterval); typingInterval = null; }
    }, 16);
}

function gerarFeedback(saude, educ, seg, infra, total, delta, eventoOk, eventoIgnoradoFlag) {
    let msg = '';
    if (total > 100) msg = escolher(feedbacksPorSituacao.deficit);
    else if (eventoIgnoradoFlag) msg = escolher(feedbacksPorSituacao.eventoIgnorado);
    else if (eventoOk && eventoAtual) msg = escolher(feedbacksPorSituacao.eventoResolvido);
    else if (saude >= 40) msg = escolher(feedbacksPorSituacao.saudeAlta);
    else if (educ >= 40) msg = escolher(feedbacksPorSituacao.educacaoAlta);
    else if (seg >= 35) msg = escolher(feedbacksPorSituacao.segurancaAlta);
    else if (infra >= 35) msg = escolher(feedbacksPorSituacao.infraAlta);
    else if (indicadores.meioambiente >= 60) msg = escolher(feedbacksPorSituacao.meioambienteAlto);
    else if (indicadores.cultura >= 55) msg = escolher(feedbacksPorSituacao.culturaAlta);
    else if (calcIDH() >= 0.72) msg = escolher(feedbacksPorSituacao.idhAlto);
    else if (total === 100) msg = escolher(feedbacksPorSituacao.equilibrado);
    else msg = escolher(feedbacksPorSituacao.geral);
    digitarTexto(msg);
}

function perguntarIA(chave) {
    const mapaChaves = {
        'O que é o Princípio da Transparência?': 'transparencia',
        'Como funciona o princípio do equilíbrio fiscal no orçamento público brasileiro?': 'equilibrio',
        'O que é a Lei de Responsabilidade Fiscal e como ela impacta gestores municipais?': 'lrf',
        'O que é o IDH e como o investimento em saúde e educação afeta o índice de desenvolvimento humano municipal?': 'idh'
    };
    const chaveInterna = mapaChaves[chave] || 'geral';
    const msg = respostasPerguntas[chaveInterna] || escolher(feedbacksPorSituacao.geral);
    digitarTexto(msg);
}

// ==================== NOTIFICAÇÕES ====================
function mostrarNotificacao(texto, tipo) {
    const cores = {
        red: 'bg-red-900 border-red-500 text-red-200',
        green: 'bg-green-900 border-green-500 text-green-200',
        yellow: 'bg-yellow-900 border-yellow-500 text-yellow-200',
    };
    const div = document.createElement('div');
    div.className = `notification glass-light border px-4 py-3 rounded-2xl text-sm max-w-xs ${cores[tipo] || cores.green}`;
    div.textContent = texto;
    div.setAttribute('role', 'alert');
    div.setAttribute('aria-live', 'assertive');
    div.setAttribute('aria-atomic', 'true');
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 4000);
}

// ==================== INIT ====================
updateSliders();
lancarNovoEvento();
