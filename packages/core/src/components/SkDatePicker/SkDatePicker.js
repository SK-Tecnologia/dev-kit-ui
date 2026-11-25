/**
 * SkDatePicker.js
 * ----------------------------------------------------------------------------
 * Calendario popup para um `<input type="text">`, em tres modos: `DATA`
 * (dd/mm/aaaa), `DATA_HORA` (dd/mm/aaaa hh:mm) e `HORA` (hh:mm). Substitui os
 * pickers nativos `date`/`datetime-local`/`time`, que nao sao estilizaveis e
 * seguem o idioma do sistema operacional em vez do idioma da tela.
 *
 * Markup esperado (ja presente no DOM antes do attachTo):
 *   <div class="sk-input-cal-wrap">
 *       <input type="text" id="dtInicio">
 *       <button type="button" class="sk-btn-cal">...</button>
 *   </div>
 *
 * Uso:
 *   const picker = new SkDatePicker();
 *   picker.attachTo('dtInicio');               // DATA (default)
 *   picker.attachTo('dtFim', 'DATA_HORA');
 *   picker.attachTo(inputEl, 'HORA');          // aceita elemento tambem
 *   picker.destruir();                         // no unmount
 *
 * Comportamento:
 *   - digitacao e mascarada enquanto se digita; no blur, valor invalido marca
 *     o wrapper com `.sk-invalid` e valor valido e normalizado;
 *   - tecla "h"/"H" no campo preenche com agora;
 *   - em `DATA`, clicar um dia grava e fecha; em `DATA_HORA`/`HORA` o popup
 *     ganha linha de hora/minuto + "Agora"/"OK", e so o "OK" grava;
 *   - o popup se reposiciona para nao ser cortado: alinha pela direita, abre
 *     para cima, e - se o ancestral que recorta for `overflow:hidden` (nunca
 *     rolavel) - foge para `position:fixed` na viewport.
 *
 * Portado de components/SkDatePicker/ do addon, com o algoritmo de
 * posicionamento preservado integralmente. Mudou:
 *   - as classes geradas ganharam prefixo (`.picker` -> `.sk-picker`,
 *     `.day` -> `.sk-picker-dia`, `.open` -> `.sk-aberto`): `.picker` e
 *     `.day` sao genericas demais para uma biblioteca;
 *   - `.input-cal-wrap`/`.btn-cal`/`.invalid` continuam aceitas junto das
 *     novas `.sk-input-cal-wrap`/`.sk-btn-cal`/`.sk-invalid`, para o markup
 *     atual das telas nao precisar mudar;
 *   - `<ion-icon name="time">` virou icone inline;
 *   - `attachTo` aceita elemento ou id, e e idempotente (religar o mesmo
 *     campo nao acumula listener - antes acumulava, e a mascara rodava N
 *     vezes por tecla depois de alguns re-renders);
 *   - `destruir()` solta os listeners e remove os popups criados;
 *   - Escape fecha o popup aberto.
 */
import './SkDatePicker.css';
import {temDom} from '../../internal/dom.js';
import {icone} from '../../icons/index.js';

const TIPO_DATA = 'DATA';
const TIPO_DATA_HORA = 'DATA_HORA';
const TIPO_HORA = 'HORA';

const SEL_WRAP = '.sk-input-cal-wrap, .input-cal-wrap';
const SEL_BTN = '.sk-btn-cal, .btn-cal';
const SEL_ABERTO = '.sk-picker.sk-aberto';

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

let instanciasGlobais = 0;
let fecharTudoLigado = false;

function fecharTodosPickers() {
    document.querySelectorAll(SEL_ABERTO).forEach((p) => p.classList.remove('sk-aberto'));
}

function ligarEventosGlobais() {
    if (fecharTudoLigado) {
        return;
    }
    fecharTudoLigado = true;
    document.addEventListener('click', (e) => {
        if (!e.target.closest(SEL_WRAP)) {
            fecharTodosPickers();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            fecharTodosPickers();
        }
    });
}

export class SkDatePicker {
    constructor() {
        /** @type {Object<string, Object>} estado do popup por campo */
        this.pickerState = {};
        /** @type {Object<string, string>} tipo por campo */
        this.fieldTipo = {};
        /** @type {Array<{el: HTMLElement, tipo: string, fn: Function, captura?: boolean}>} */
        this._listeners = [];
        /** @type {Set<string>} ids de campo ligados */
        this.activePickers = new Set();

        if (temDom()) {
            instanciasGlobais++;
            ligarEventosGlobais();
        }
    }

    _on(el, tipo, fn) {
        el.addEventListener(tipo, fn);
        this._listeners.push({el, tipo, fn});
    }

    /**
     * @param {HTMLInputElement|string} input elemento ou id
     * @param {'DATA'|'DATA_HORA'|'HORA'=} tipo default DATA
     */
    attachTo(input, tipo) {
        if (!temDom()) {
            return;
        }
        const el = typeof input === 'string' ? document.getElementById(input) : input;
        if (!el) {
            return;
        }
        if (!el.id) {
            el.id = 'sk-dp-' + (++instanciasGlobais) + '-' + Math.random().toString(36).slice(2, 8);
        }
        const inputId = el.id;

        const t = (tipo === TIPO_DATA_HORA || tipo === TIPO_HORA) ? tipo : TIPO_DATA;
        this.fieldTipo[inputId] = t;

        // Idempotente: religar o mesmo campo so atualiza o tipo. Sem isto, um
        // re-render que chame attachTo de novo empilha outro conjunto de
        // listeners no mesmo input.
        if (this.activePickers.has(inputId)) {
            return;
        }
        this.activePickers.add(inputId);

        const wrapper = el.closest(SEL_WRAP);
        if (!wrapper) {
            return;
        }
        const btn = wrapper.querySelector(SEL_BTN);

        let picker = document.getElementById('sk-picker-' + inputId);
        if (!picker) {
            picker = document.createElement('div');
            picker.id = 'sk-picker-' + inputId;
            picker.className = 'sk-picker';
            wrapper.appendChild(picker);
        }

        if (btn) {
            this._on(btn, 'click', (e) => {
                e.stopPropagation();
                if (el.disabled || btn.disabled) {
                    return;
                }
                this.togglePicker(inputId);
            });
        }

        this._on(el, 'input', (e) => {
            if (el.disabled) {
                return;
            }
            e.target.value = this.maskInput(e.target.value, this.fieldTipo[inputId]);
        });

        this._on(el, 'blur', () => {
            const parsed = this.parseValue(el.value, this.fieldTipo[inputId]);
            if (el.value && !parsed) {
                wrapper.classList.add('sk-invalid', 'invalid');
            } else {
                wrapper.classList.remove('sk-invalid', 'invalid');
                if (parsed) {
                    el.value = parsed;
                }
            }
        });

        this._on(el, 'keydown', (e) => {
            if (e.key === 'h' || e.key === 'H') {
                e.preventDefault();
                el.value = this.nowStr(this.fieldTipo[inputId]);
                el.dispatchEvent(new Event('change', {bubbles: true}));
                this.closePicker(inputId);
            }
        });
    }

    /** Solta os listeners deste picker e remove os popups que ele criou. */
    destruir() {
        this._listeners.forEach(({el, tipo, fn}) => el.removeEventListener(tipo, fn));
        this._listeners = [];
        this.activePickers.forEach((id) => {
            const p = document.getElementById('sk-picker-' + id);
            if (p && p.parentElement) {
                p.parentElement.removeChild(p);
            }
        });
        this.activePickers.clear();
        this.pickerState = {};
        this.fieldTipo = {};
    }

    togglePicker(fieldId) {
        const tipo = this.fieldTipo[fieldId] || TIPO_DATA;
        const picker = document.getElementById('sk-picker-' + fieldId);
        if (!picker) {
            return;
        }
        const isOpen = picker.classList.contains('sk-aberto');
        fecharTodosPickers();
        if (isOpen) {
            return;
        }

        const input = document.getElementById(fieldId);
        const now = new Date();
        const parsed = this.parseValue(input.value, tipo);
        let baseDate = now;
        let hour = now.getHours();
        let minute = now.getMinutes();

        if (parsed) {
            if (tipo === TIPO_HORA) {
                const hm = parsed.split(':');
                hour = +hm[0];
                minute = +hm[1];
            } else {
                const partes = parsed.split(' ');
                baseDate = this.parseFieldDate(partes[0]);
                if (partes[1]) {
                    const hm2 = partes[1].split(':');
                    hour = +hm2[0];
                    minute = +hm2[1];
                }
            }
        }

        this.pickerState[fieldId] = {
            tipo,
            navYear: baseDate.getFullYear(),
            navMonth: baseDate.getMonth(),
            selYear: baseDate.getFullYear(),
            selMonth: baseDate.getMonth(),
            selDay: baseDate.getDate(),
            hour,
            minute
        };

        this.renderPicker(fieldId);
        picker.classList.add('sk-aberto');
        this.ajustarAlinhamento(fieldId);
    }

    /**
     * O popup abre alinhado a esquerda e para BAIXO por padrao. Num campo
     * estreito ou perto da borda de um container que recorta
     * (overflow != visible), isso o deixa cortado. Aqui medimos o primeiro
     * ancestral que recorta, nos dois eixos, e corrigimos: alinhar pela
     * direita (.sk-picker--right), abrir para cima (.sk-picker--cima) ou -
     * quando aquele ancestral e `overflow:hidden`, isto e, nem rolar ate o
     * conteudo cortado e possivel - fugir para `position:fixed` na viewport.
     */
    ajustarAlinhamento(fieldId) {
        const input = document.getElementById(fieldId);
        const wrapper = input && input.closest(SEL_WRAP);
        const picker = document.getElementById('sk-picker-' + fieldId);
        if (!wrapper || !picker) {
            return;
        }
        picker.classList.remove('sk-picker--right', 'sk-picker--cima', 'sk-picker--fixo');
        picker.style.cssText = '';

        const wrapperRect = wrapper.getBoundingClientRect();
        const pickerWidth = Math.max(wrapperRect.width, picker.offsetWidth || 240, 240);
        const limiteDireito = this.limiteRecorte(wrapper, 'right');
        if (wrapperRect.left + pickerWidth > limiteDireito) {
            picker.classList.add('sk-picker--right');
        }

        const pickerHeight = picker.offsetHeight;
        const limiteInferior = this.limiteRecorte(wrapper, 'bottom');
        const espacoAbaixo = limiteInferior - wrapperRect.bottom;
        const espacoAcima = wrapperRect.top - this.limiteRecorte(wrapper, 'top');

        if (espacoAbaixo >= pickerHeight + 4) {
            return;
        }
        if (espacoAcima >= pickerHeight + 4) {
            picker.classList.add('sk-picker--cima');
            return;
        }
        if (!this.ancestralPermiteRolagem(wrapper)) {
            this._fixarNaViewport(picker, wrapperRect, pickerWidth, pickerHeight);
        }
    }

    /**
     * True se o primeiro ancestral que recorta verticalmente deixa rolar ate
     * o conteudo cortado (auto/scroll); false se for hidden/clip. Chegar na
     * viewport sem nenhum ancestral que recorte conta como true (e a rolagem
     * da propria pagina).
     */
    ancestralPermiteRolagem(el) {
        let node = el.parentElement;
        while (node && node !== document.body && node !== document.documentElement) {
            const estilo = window.getComputedStyle(node);
            if (estilo.overflowY === 'auto' || estilo.overflowY === 'scroll') {
                return true;
            }
            if (estilo.overflow !== 'visible' || estilo.overflowX !== 'visible' || estilo.overflowY !== 'visible') {
                return false;
            }
            node = node.parentElement;
        }
        return true;
    }

    /**
     * Ultimo recurso: nem embaixo nem em cima coube dentro do ancestral que
     * recorta, e ele e `overflow:hidden`. Sai do fluxo (coordenadas de
     * viewport) para nao ficar cortado e inacessivel para sempre.
     */
    _fixarNaViewport(picker, wrapperRect, pickerWidth, pickerHeight) {
        picker.classList.add('sk-picker--fixo');
        const viewportW = document.documentElement.clientWidth;
        const viewportH = document.documentElement.clientHeight;

        const left = Math.max(8, Math.min(wrapperRect.left, viewportW - pickerWidth - 8));
        let top = wrapperRect.bottom + 4;
        if (top + pickerHeight > viewportH) {
            top = wrapperRect.top - pickerHeight - 4;
        }
        top = Math.max(8, Math.min(top, viewportH - pickerHeight - 8));

        picker.style.position = 'fixed';
        picker.style.left = left + 'px';
        picker.style.top = top + 'px';
        picker.style.right = 'auto';
        picker.style.bottom = 'auto';
        picker.style.width = pickerWidth + 'px';
    }

    /**
     * Borda do primeiro ancestral com overflow != visible nesse lado (em
     * coordenada de viewport), ou a borda da viewport se nenhum recortar.
     * @param {HTMLElement} el
     * @param {'right'|'bottom'|'top'} lado
     */
    limiteRecorte(el, lado) {
        let node = el.parentElement;
        while (node && node !== document.body && node !== document.documentElement) {
            const estilo = window.getComputedStyle(node);
            if (estilo.overflow !== 'visible' || estilo.overflowX !== 'visible' || estilo.overflowY !== 'visible') {
                return node.getBoundingClientRect()[lado];
            }
            node = node.parentElement;
        }
        if (lado === 'right') {
            return document.documentElement.clientWidth;
        }
        if (lado === 'top') {
            return 0;
        }
        return document.documentElement.clientHeight;
    }

    closePicker(fieldId) {
        const p = document.getElementById('sk-picker-' + fieldId);
        if (p) {
            p.classList.remove('sk-aberto');
        }
    }

    renderPicker(fieldId) {
        const state = this.pickerState[fieldId];
        const picker = document.getElementById('sk-picker-' + fieldId);
        if (!state || !picker) {
            return;
        }
        const tipo = state.tipo;
        let html = '';

        if (tipo !== TIPO_HORA) {
            html += this.buildCalendarHtml(state);
        }
        if (tipo !== TIPO_DATA) {
            html += this.buildTimeRowHtml(state);
            html += this.buildActionsHtml();
        }
        picker.innerHTML = html;

        if (tipo !== TIPO_HORA) {
            picker.querySelector('.sk-picker-mes-ant').onclick = (e) => {
                e.stopPropagation();
                this.shiftMonth(fieldId, -1);
            };
            picker.querySelector('.sk-picker-mes-prox').onclick = (e) => {
                e.stopPropagation();
                this.shiftMonth(fieldId, 1);
            };
            picker.querySelectorAll('.sk-picker-dia:not(.sk-picker-dia--vazio)').forEach((btn) => {
                btn.onclick = (e) => {
                    e.stopPropagation();
                    this.pickDay(fieldId, parseInt(btn.dataset.day, 10));
                };
            });
        }

        if (tipo !== TIPO_DATA) {
            picker.querySelector('.sk-picker-hora').onchange = function () {
                state.hour = +this.value;
            };
            picker.querySelector('.sk-picker-minuto').onchange = function () {
                state.minute = +this.value;
            };
            picker.querySelector('[data-act="now"]').onclick = (e) => {
                e.stopPropagation();
                this.setNow(fieldId);
            };
            picker.querySelector('[data-act="ok"]').onclick = (e) => {
                e.stopPropagation();
                this.commit(fieldId);
            };
        }
    }

    buildCalendarHtml(state) {
        const today = new Date();
        const firstDay = new Date(state.navYear, state.navMonth, 1).getDay();
        const daysInMonth = new Date(state.navYear, state.navMonth + 1, 0).getDate();

        let html = ''
            + '<div class="sk-picker-nav">'
                + '<button type="button" class="sk-picker-mes-ant" aria-label="Mês anterior">&#8249;</button>'
                + '<span class="sk-picker-mes-label">' + MESES[state.navMonth] + ' ' + state.navYear + '</span>'
                + '<button type="button" class="sk-picker-mes-prox" aria-label="Próximo mês">&#8250;</button>'
            + '</div>'
            + '<div class="sk-picker-grid">';

        DIAS.forEach((d) => {
            html += '<span class="sk-picker-dia-nome">' + d + '</span>';
        });
        for (let i = 0; i < firstDay; i++) {
            html += '<span class="sk-picker-dia sk-picker-dia--vazio"></span>';
        }
        for (let d = 1; d <= daysInMonth; d++) {
            let cls = 'sk-picker-dia';
            const isToday = d === today.getDate()
                && state.navMonth === today.getMonth()
                && state.navYear === today.getFullYear();
            const isSel = d === state.selDay
                && state.navMonth === state.selMonth
                && state.navYear === state.selYear;
            if (isToday) {
                cls += ' sk-picker-dia--hoje';
            }
            if (isSel) {
                cls += ' sk-picker-dia--sel';
            }
            html += '<button type="button" class="' + cls + '" data-day="' + d + '">' + d + '</button>';
        }
        html += '</div>';
        return html;
    }

    buildTimeRowHtml(state) {
        let hourOpts = '';
        let minuteOpts = '';
        for (let h = 0; h < 24; h++) {
            hourOpts += '<option value="' + h + '"' + (h === state.hour ? ' selected' : '') + '>' + this.pad(h) + '</option>';
        }
        for (let m = 0; m < 60; m++) {
            minuteOpts += '<option value="' + m + '"' + (m === state.minute ? ' selected' : '') + '>' + this.pad(m) + '</option>';
        }
        return ''
            + '<div class="sk-picker-time-row">'
                + icone('clock', {classe: 'sk-picker-time-icon'})
                + '<select class="sk-picker-hora" aria-label="Hora">' + hourOpts + '</select>'
                + '<span class="sk-picker-time-sep">:</span>'
                + '<select class="sk-picker-minuto" aria-label="Minuto">' + minuteOpts + '</select>'
            + '</div>';
    }

    buildActionsHtml() {
        return ''
            + '<div class="sk-picker-actions">'
                + '<button type="button" class="sk-picker-btn-link" data-act="now">Agora</button>'
                + '<button type="button" class="sk-picker-btn-ok" data-act="ok">OK</button>'
            + '</div>';
    }

    shiftMonth(fieldId, delta) {
        const s = this.pickerState[fieldId];
        s.navMonth += delta;
        if (s.navMonth > 11) {
            s.navMonth = 0;
            s.navYear++;
        }
        if (s.navMonth < 0) {
            s.navMonth = 11;
            s.navYear--;
        }
        this.renderPicker(fieldId);
    }

    pickDay(fieldId, day) {
        const s = this.pickerState[fieldId];
        s.selDay = day;
        s.selMonth = s.navMonth;
        s.selYear = s.navYear;

        if (s.tipo === TIPO_DATA) {
            this.commit(fieldId);
        } else {
            this.renderPicker(fieldId);
        }
    }

    setNow(fieldId) {
        const s = this.pickerState[fieldId];
        const now = new Date();
        s.hour = now.getHours();
        s.minute = now.getMinutes();
        if (s.tipo === TIPO_DATA_HORA) {
            s.navYear = now.getFullYear();
            s.selYear = now.getFullYear();
            s.navMonth = now.getMonth();
            s.selMonth = now.getMonth();
            s.selDay = now.getDate();
        }
        this.renderPicker(fieldId);
    }

    commit(fieldId) {
        const s = this.pickerState[fieldId];
        const input = document.getElementById(fieldId);
        let val;

        if (s.tipo === TIPO_HORA) {
            val = this.pad(s.hour) + ':' + this.pad(s.minute);
        } else {
            const datePart = this.pad(s.selDay) + '/' + this.pad(s.selMonth + 1) + '/' + s.selYear;
            val = (s.tipo === TIPO_DATA_HORA)
                ? datePart + ' ' + this.pad(s.hour) + ':' + this.pad(s.minute)
                : datePart;
        }

        input.value = val;
        const wrap = input.closest(SEL_WRAP);
        if (wrap) {
            wrap.classList.remove('sk-invalid', 'invalid');
        }
        input.dispatchEvent(new Event('change', {bubbles: true}));
        this.closePicker(fieldId);
    }

    /**
     * Normaliza um valor digitado, ou null se invalido.
     * @param {string} raw
     * @param {'DATA'|'DATA_HORA'|'HORA'} tipo
     * @returns {string|null}
     */
    parseValue(raw, tipo) {
        if (!raw) {
            return null;
        }
        if (tipo === TIPO_HORA) {
            return this.parseTimeOnly(raw);
        }
        if (tipo === TIPO_DATA_HORA) {
            const partes = raw.trim().split(/\s+/);
            const dataStr = this.parseDateOnly(partes[0]);
            if (!dataStr) {
                return null;
            }
            const horaStr = this.parseTimeOnly(partes[1] || '00:00');
            if (!horaStr) {
                return null;
            }
            return dataStr + ' ' + horaStr;
        }
        return this.parseDateOnly(raw);
    }

    parseDateOnly(raw) {
        if (!raw) {
            return null;
        }
        const s = raw.trim().replace(/[.\s]/g, '/').replace(/-/g, '/').replace(/\//g, '');
        if (!/^\d{8}$/.test(s)) {
            return null;
        }
        const d = s.substring(0, 2);
        const m = s.substring(2, 4);
        const y = s.substring(4, 8);
        const date = new Date(+y, +m - 1, +d);
        if (date.getFullYear() === +y && date.getMonth() === +m - 1 && date.getDate() === +d) {
            return this.pad(d) + '/' + this.pad(m) + '/' + y;
        }
        return null;
    }

    parseTimeOnly(raw) {
        if (!raw) {
            return null;
        }
        const digits = raw.replace(/\D/g, '');
        if (digits.length !== 4) {
            return null;
        }
        const hh = +digits.slice(0, 2);
        const mm = +digits.slice(2, 4);
        if (hh > 23 || mm > 59) {
            return null;
        }
        return this.pad(hh) + ':' + this.pad(mm);
    }

    parseFieldDate(ddmmyyyy) {
        const p = ddmmyyyy.split('/');
        return new Date(+p[2], +p[1] - 1, +p[0]);
    }

    /**
     * Mascara progressiva enquanto o usuario digita.
     * @param {string} raw
     * @param {'DATA'|'DATA_HORA'|'HORA'} tipo
     * @returns {string}
     */
    maskInput(raw, tipo) {
        let digits = raw.replace(/\D/g, '');

        if (tipo === TIPO_HORA) {
            digits = digits.slice(0, 4);
            return digits.length >= 3 ? digits.slice(0, 2) + ':' + digits.slice(2) : digits;
        }

        if (tipo === TIPO_DATA_HORA) {
            digits = digits.slice(0, 12);
            const datePart = this.maskDatePart(digits.slice(0, 8));
            const timePart = digits.slice(8);
            if (!timePart.length) {
                return datePart;
            }
            return datePart + ' ' + (timePart.length >= 3 ? timePart.slice(0, 2) + ':' + timePart.slice(2) : timePart);
        }

        return this.maskDatePart(digits.slice(0, 8));
    }

    maskDatePart(digits) {
        if (digits.length >= 5) {
            return digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
        }
        if (digits.length >= 3) {
            return digits.slice(0, 2) + '/' + digits.slice(2);
        }
        return digits;
    }

    pad(n) {
        return String(n).padStart(2, '0');
    }

    /** Valor de "agora" no formato do tipo. */
    nowStr(tipo) {
        const d = new Date();
        const dataStr = this.pad(d.getDate()) + '/' + this.pad(d.getMonth() + 1) + '/' + d.getFullYear();
        const horaStr = this.pad(d.getHours()) + ':' + this.pad(d.getMinutes());
        if (tipo === TIPO_HORA) {
            return horaStr;
        }
        if (tipo === TIPO_DATA_HORA) {
            return dataStr + ' ' + horaStr;
        }
        return dataStr;
    }
}

SkDatePicker.TIPO_DATA = TIPO_DATA;
SkDatePicker.TIPO_DATA_HORA = TIPO_DATA_HORA;
SkDatePicker.TIPO_HORA = TIPO_HORA;

export default SkDatePicker;
