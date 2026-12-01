/**
 * tooltip.js
 * ----------------------------------------------------------------------------
 * Tooltip customizado (cantos arredondados, cor suave) para substituir o balao
 * nativo do atributo "title" do navegador.
 *
 * So aparece apos o mouse ficar parado em cima do elemento por `delayMs` sem
 * nenhuma acao - clique/mousedown ou foco cancelam o balao pendente ou escondem
 * na hora se ja estiver visivel, porque nesse momento o usuario ja sabe o que o
 * campo faz.
 *
 * Nao troca "title" automaticamente: marque o elemento com o atributo
 * data-dk-tooltip="texto". Um unico balao e reaproveitado e segue o cursor via
 * position:fixed em document.body, pra nunca ser cortado por overflow:hidden
 * dos pais.
 *
 * Uso:
 *   import {Tooltip} from '@sk-tecnologia/dev-kit-ui';
 *   Tooltip.init();                  // uma vez, no boot da tela
 *   Tooltip.init({delayMs: 600});   // opcional
 *   Tooltip.destroy();                 // no unmount (React)
 *
 * Portado de components/SkTooltip/ do addon. API `iniciar()` virou `init()`; o
 * parametro de opcoes e o `destroy()` sao novos (o atraso era a constante
 * ATRASO_MS = 1500 e nao havia como desligar os listeners globais, o que
 * vazava em componentes React desmontados).
 */
import './tooltip.css';
import {temDom} from '../../internal/dom.js';

const ATRIBUTO = 'data-dk-tooltip';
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
    elemento.className = 'dk-tooltip';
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
        elemento.classList.remove('dk-tooltip--visible');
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
    el.classList.add('dk-tooltip--visible');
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
    // mouseout tambem dispara ao passar do elemento para um FILHO (o <svg>
    // dentro de um botao de icone). O mouse continua dentro do alvo: nao
    // esconde nem reinicia o atraso.
    const destino = evento.relatedTarget;
    if (destino && typeof alvoAtual.contains === 'function' && alvoAtual.contains(destino)) {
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
 * uma vez: nao duplica listener, so atualiza o `delayMs` informado.
 * Nao ha contagem de referencia aqui - um unico destroy() desliga tudo. O hook
 * React `useTooltip` conta quantos componentes montados o usam e so chama
 * destroy() quando o ultimo desmonta.
 * @param {{delayMs?: number}=} opts
 */
export function init(opts) {
    if (!temDom()) {
        return;
    }
    if (opts && typeof opts.delayMs === 'number') {
        atrasoMs = opts.delayMs;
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
export function destroy() {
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

export const Tooltip = {init, destroy};

export default Tooltip;
