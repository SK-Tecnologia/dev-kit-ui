/**
 * SkTooltip.js
 * ----------------------------------------------------------------------------
 * Tooltip customizado (cantos arredondados, cor suave) para substituir o balao
 * nativo do atributo "title" do navegador.
 *
 * So aparece apos o mouse ficar parado em cima do elemento por `atrasoMs` sem
 * nenhuma acao - clique/mousedown ou foco cancelam o balao pendente ou escondem
 * na hora se ja estiver visivel, porque nesse momento o usuario ja sabe o que o
 * campo faz.
 *
 * Nao troca "title" automaticamente: marque o elemento com o atributo
 * data-sk-tooltip="texto". Um unico balao e reaproveitado e segue o cursor via
 * position:fixed em document.body, pra nunca ser cortado por overflow:hidden
 * dos pais.
 *
 * Uso:
 *   import {SkTooltip} from '@sk-ui/core';
 *   SkTooltip.iniciar();                  // uma vez, no boot da tela
 *   SkTooltip.iniciar({atrasoMs: 600});   // opcional
 *   SkTooltip.destruir();                 // no unmount (React)
 *
 * Portado de components/SkTooltip/ do addon. API `iniciar()` mantida; o
 * parametro de opcoes e o `destruir()` sao novos (o atraso era a constante
 * ATRASO_MS = 1500 e nao havia como desligar os listeners globais, o que
 * vazava em componentes React desmontados).
 */
import './SkTooltip.css';
import {temDom} from '../../internal/dom.js';

const ATRIBUTO = 'data-sk-tooltip';
const DESLOCAMENTO = 14;
const ATRASO_PADRAO_MS = 1500;

let iniciado = false;
let atrasoMs = ATRASO_PADRAO_MS;
let elemento = null;
let alvoAtual = null;
let timerExibicao = null;
let ultimoEvento = null;

function garantirElemento() {
    if (elemento) {
        return elemento;
    }
    elemento = document.createElement('div');
    elemento.className = 'sk-tooltip';
    elemento.setAttribute('role', 'tooltip');
    document.body.appendChild(elemento);
    return elemento;
}

function posicionar(evento) {
    const el = garantirElemento();
    let x = evento.clientX + DESLOCAMENTO;
    let y = evento.clientY + DESLOCAMENTO;
    const retangulo = el.getBoundingClientRect();
    if (x + retangulo.width > window.innerWidth - 8) {
        x = evento.clientX - retangulo.width - DESLOCAMENTO;
    }
    if (y + retangulo.height > window.innerHeight - 8) {
        y = evento.clientY - retangulo.height - DESLOCAMENTO;
    }
    el.style.left = Math.max(4, x) + 'px';
    el.style.top = Math.max(4, y) + 'px';
}

function aoMover(evento) {
    ultimoEvento = evento;
    posicionar(evento);
}

function cancelarTimer() {
    if (timerExibicao) {
        clearTimeout(timerExibicao);
        timerExibicao = null;
    }
}

function esconder() {
    cancelarTimer();
    if (elemento) {
        elemento.classList.remove('sk-tooltip--visivel');
    }
    alvoAtual = null;
    document.removeEventListener('mousemove', aoMover);
}

function mostrar(alvo) {
    timerExibicao = null;
    const texto = alvo.getAttribute(ATRIBUTO);
    if (!texto || !ultimoEvento) {
        return;
    }
    const el = garantirElemento();
    el.textContent = texto;
    el.classList.add('sk-tooltip--visivel');
    posicionar(ultimoEvento);
    document.addEventListener('mousemove', aoMover);
}

function aoEntrar(evento) {
    const alvo = evento.target.closest ? evento.target.closest('[' + ATRIBUTO + ']') : null;
    if (!alvo || alvo === alvoAtual) {
        return;
    }
    alvoAtual = alvo;
    ultimoEvento = evento;
    cancelarTimer();
    timerExibicao = setTimeout(() => mostrar(alvo), atrasoMs);
}

function aoSair(evento) {
    if (!alvoAtual) {
        return;
    }
    const alvo = evento.target.closest ? evento.target.closest('[' + ATRIBUTO + ']') : null;
    if (alvo !== alvoAtual) {
        return;
    }
    esconder();
}

/** Clique ou foco = acao do usuario: cancela/esconde na hora. */
function aoAgir() {
    if (timerExibicao || alvoAtual) {
        esconder();
    }
}

/**
 * Liga os listeners globais (delegados em document). Seguro chamar mais de
 * uma vez.
 * @param {{atrasoMs?: number}=} opts
 */
export function iniciar(opts) {
    if (!temDom()) {
        return;
    }
    if (opts && typeof opts.atrasoMs === 'number') {
        atrasoMs = opts.atrasoMs;
    }
    if (iniciado) {
        return;
    }
    iniciado = true;
    document.addEventListener('mouseover', aoEntrar, true);
    document.addEventListener('mouseout', aoSair, true);
    document.addEventListener('mousedown', aoAgir, true);
    document.addEventListener('focus', aoAgir, true);
    document.addEventListener('scroll', esconder, true);
}

/** Desliga os listeners e remove o balao do DOM. */
export function destruir() {
    if (!temDom() || !iniciado) {
        return;
    }
    iniciado = false;
    esconder();
    document.removeEventListener('mouseover', aoEntrar, true);
    document.removeEventListener('mouseout', aoSair, true);
    document.removeEventListener('mousedown', aoAgir, true);
    document.removeEventListener('focus', aoAgir, true);
    document.removeEventListener('scroll', esconder, true);
    if (elemento && elemento.parentElement) {
        elemento.parentElement.removeChild(elemento);
    }
    elemento = null;
    atrasoMs = ATRASO_PADRAO_MS;
}

export const SkTooltip = {iniciar, destruir};

export default SkTooltip;
