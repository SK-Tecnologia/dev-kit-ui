/**
 * date-picker.js
 * ----------------------------------------------------------------------------
 * Calendario popup para um `<input type="text">`, em tres modos: `date`
 * (dd/mm/aaaa), `datetime` (dd/mm/aaaa hh:mm) e `time` (hh:mm). Substitui os
 * pickers nativos `date`/`datetime-local`/`time`, que nao sao estilizaveis e
 * seguem o idioma do sistema operacional em vez do idioma da tela.
 *
 * Markup esperado (ja presente no DOM antes do attachTo):
 *   <div class="dk-input-cal-wrap">
 *       <input type="text" id="dtInicio">
 *       <button type="button" class="dk-btn-cal">...</button>
 *   </div>
 *
 * Uso:
 *   const picker = new DatePicker();          // ou new DatePicker({texts: {...}})
 *   picker.attachTo('dtInicio');               // 'date' (default)
 *   picker.attachTo('dtFim', 'datetime');
 *   picker.attachTo(inputEl, 'time');          // aceita elemento tambem
 *   picker.destroy();                          // no unmount
 *
 * Comportamento:
 *   - digitacao e mascarada enquanto se digita; no blur, valor invalido marca
 *     o wrapper com `.dk-invalid` e valor valido e normalizado;
 *   - tecla "h"/"H" no campo preenche com agora;
 *   - em `date`, clicar um dia grava e fecha; em `datetime`/`time` o popup
 *     ganha linha de hora/minuto + "Agora"/"OK", e so o "OK" grava;
 *   - o popup se reposiciona para nao ser cortado: alinha pela direita, abre
 *     para cima, e - se o ancestral que recorta for `overflow:hidden` (nunca
 *     rolavel) - foge para `position:fixed` na viewport.
 *
 * Portado de components/SkDatePicker/ do addon, com o algoritmo de
 * posicionamento preservado integralmente. Mudou:
 *   - as classes geradas ganharam prefixo (`.picker` -> `.dk-date-picker`,
 *     `.day` -> `.dk-date-picker-day`, `.open` -> `.dk-date-picker--open`): `.picker` e
 *     `.day` sao genericas demais para uma biblioteca;
 *   - API em ingles: tipos `'date'|'datetime'|'time'` (antes `DATA`,
 *     `DATA_HORA`, `HORA`), `destroy()` (antes `destruir()`), `data-action`;
 *     os textos exibidos (meses, dias, "Agora", "OK") vem de `options.texts`;
 *   - `.input-cal-wrap`/`.btn-cal`/`.invalid` continuam aceitas junto das
 *     novas `.dk-input-cal-wrap`/`.dk-btn-cal`/`.dk-invalid`, para o markup
 *     atual das telas nao precisar mudar;
 *   - `<ion-icon name="time">` virou iconSvg inline;
 *   - `attachTo` aceita elemento ou id, e e idempotente por elemento (religar
 *     o mesmo input nao acumula listener; se o input daquele id foi recriado
 *     por um re-render, o antigo e solto e o novo e ligado);
 *   - `destroy()` solta os listeners e remove os popups criados;
 *   - Escape fecha o popup aberto.
 */
import './date-picker.css';
import {escapeAttr, escapeHtml, temDom} from '../../internal/dom.js';
import {iconSvg} from '../../icons/index.js';

const TYPE_DATE = 'date';
const TYPE_DATETIME = 'datetime';
const TYPE_TIME = 'time';

/**
 * Tipos desconhecidos ja avisados no console (um aviso por tipo, por pagina):
 * `attachTo(el, 'DATA_HORA')` caia em 'date' calado e o campo perdia a hora
 * sem ninguem perceber (lacuna L12 da migracao do addon).
 */
const tiposAvisados = new Set();

const SEL_WRAP = '.dk-input-cal-wrap, .input-cal-wrap';
const SEL_BTN = '.dk-btn-cal, .btn-cal';
const SEL_ABERTO = '.dk-date-picker.dk-date-picker--open';

/**
 * @typedef {Object} DatePickerTexts
 * @property {string[]=} months 12 nomes de mes
 * @property {string[]=} weekdays 7 iniciais, a partir de domingo
 * @property {string=} now botao "Agora"
 * @property {string=} ok botao "OK"
 * @property {string=} prevMonth aria-label
 * @property {string=} nextMonth aria-label
 * @property {string=} hour aria-label
 * @property {string=} minute aria-label
 */

/** @type {Required<DatePickerTexts>} */
const DEFAULT_TEXTS = {
    months: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
    weekdays: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
    now: 'Agora',
    ok: 'OK',
    prevMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    hour: 'Hora',
    minute: 'Minuto'
};

let instanciasGlobais = 0;
let fecharTudoLigado = false;

function fecharTodosPickers() {
    document.querySelectorAll(SEL_ABERTO).forEach((p) => p.classList.remove('dk-date-picker--open'));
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

/**
 * @typedef {Object} DatePickerOptions
 * @property {DatePickerTexts=} texts sobrescreve os textos exibidos
 */

export class DatePicker {
    /** @param {DatePickerOptions=} options */
    constructor(options) {
        /** @type {DatePickerOptions} */
        this.options = options || {};
        /** @type {Required<DatePickerTexts>} */
        this.texts = Object.assign({}, DEFAULT_TEXTS, this.options.texts || {});
        /** @type {Object<string, Object>} estado do popup por campo */
        this.pickerState = {};
        /** @type {Object<string, 'date'|'datetime'|'time'>} type por campo */
        this.fieldType = {};
        /** @type {Array<{el: HTMLElement, type: string, fn: Function, captura?: boolean}>} */
        this._listeners = [];
        /** @type {Set<string>} ids de campo ligados */
        this.activePickers = new Set();
        /** @type {Map<string, HTMLElement>} elemento ligado hoje em cada id */
        this._boundEl = new Map();

        if (temDom()) {
            instanciasGlobais++;
            ligarEventosGlobais();
        }
    }

    _on(el, type, fn, id) {
        el.addEventListener(type, fn);
        this._listeners.push({el, type, fn, id});
    }

    /** Solta os listeners ligados a um id (o elemento anterior daquele id). */
    _unbindId(id) {
        this._listeners = this._listeners.filter((l) => {
            if (l.id !== id) {
                return true;
            }
            l.el.removeEventListener(l.type, l.fn);
            return false;
        });
        this._boundEl.delete(id);
    }

    /**
     * @param {HTMLInputElement|string} input elemento ou id
     * @param {'date'|'datetime'|'time'=} type default 'date'. Tipo fora da
     *   lista cai em 'date' com um console.warn (uma vez por tipo)
     */
    attachTo(input, type) {
        if (!temDom()) {
            return;
        }
        const el = typeof input === 'string' ? document.getElementById(input) : input;
        if (!el) {
            return;
        }
        if (!el.id) {
            el.id = 'dk-dp-' + (++instanciasGlobais) + '-' + Math.random().toString(36).slice(2, 8);
        }
        const inputId = el.id;

        const t = (type === TYPE_DATETIME || type === TYPE_TIME) ? type : TYPE_DATE;
        if (type != null && type !== '' && type !== t && !tiposAvisados.has(String(type))) {
            tiposAvisados.add(String(type));
            if (typeof console !== 'undefined' && console.warn) {
                console.warn('[DatePicker] tipo desconhecido "' + type + '" em attachTo: usando "date". '
                    + "Tipos aceitos: 'date', 'datetime', 'time'.");
            }
        }
        this.fieldType[inputId] = t;

        // Idempotente por ELEMENTO: religar o mesmo input so atualiza o tipo
        // (sem isto um re-render empilharia listeners). Se o host redesenhou e
        // o id agora aponta para um input novo, o antigo e solto e o novo e
        // ligado - antes a marcacao era por id e o input recriado ficava sem
        // calendario.
        if (this._boundEl.get(inputId) === el) {
            return;
        }

        const wrapper = el.closest(SEL_WRAP);
        if (!wrapper) {
            // Sem wrapper nao marca como ligado: um attachTo posterior, com o
            // markup completo, ainda liga.
            return;
        }
        if (this._boundEl.has(inputId)) {
            this._unbindId(inputId);
        }
        this._boundEl.set(inputId, el);
        this.activePickers.add(inputId);
        const btn = wrapper.querySelector(SEL_BTN);

        let picker = document.getElementById('dk-date-picker-' + inputId);
        if (picker && picker.parentElement !== wrapper) {
            picker.parentElement.removeChild(picker);
            picker = null;
        }
        if (!picker) {
            picker = document.createElement('div');
            picker.id = 'dk-date-picker-' + inputId;
            picker.className = 'dk-date-picker';
            wrapper.appendChild(picker);
        }

        if (btn) {
            this._on(btn, 'click', (e) => {
                e.stopPropagation();
                if (el.disabled || btn.disabled) {
                    return;
                }
                this.togglePicker(inputId);
            }, inputId);
        }

        this._on(el, 'input', (e) => {
            if (el.disabled) {
                return;
            }
            e.target.value = this.maskInput(e.target.value, this.fieldType[inputId]);
        }, inputId);

        this._on(el, 'blur', () => {
            const parsed = this.parseValue(el.value, this.fieldType[inputId]);
            if (el.value && !parsed) {
                wrapper.classList.add('dk-invalid', 'invalid');
            } else {
                wrapper.classList.remove('dk-invalid', 'invalid');
                if (parsed) {
                    el.value = parsed;
                }
            }
        }, inputId);

        this._on(el, 'keydown', (e) => {
            if (e.key === 'h' || e.key === 'H') {
                e.preventDefault();
                el.value = this.nowStr(this.fieldType[inputId]);
                el.dispatchEvent(new Event('change', {bubbles: true}));
                this.closePicker(inputId);
            }
        }, inputId);
    }

    /** Solta os listeners deste picker e remove os popups que ele criou. */
    destroy() {
        this._listeners.forEach(({el, type, fn}) => el.removeEventListener(type, fn));
        this._listeners = [];
        this.activePickers.forEach((id) => {
            const p = document.getElementById('dk-date-picker-' + id);
            if (p && p.parentElement) {
                p.parentElement.removeChild(p);
            }
        });
        this.activePickers.clear();
        this._boundEl.clear();
        this.pickerState = {};
        this.fieldType = {};
    }

    togglePicker(fieldId) {
        const type = this.fieldType[fieldId] || TYPE_DATE;
        const picker = document.getElementById('dk-date-picker-' + fieldId);
        if (!picker) {
            return;
        }
        const isOpen = picker.classList.contains('dk-date-picker--open');
        fecharTodosPickers();
        if (isOpen) {
            return;
        }

        const input = document.getElementById(fieldId);
        const now = new Date();
        const parsed = this.parseValue(input.value, type);
        let baseDate = now;
        let hour = now.getHours();
        let minute = now.getMinutes();

        if (parsed) {
            if (type === TYPE_TIME) {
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
            type,
            navYear: baseDate.getFullYear(),
            navMonth: baseDate.getMonth(),
            selYear: baseDate.getFullYear(),
            selMonth: baseDate.getMonth(),
            selDay: baseDate.getDate(),
            hour,
            minute
        };

        this.renderPicker(fieldId);
        picker.classList.add('dk-date-picker--open');
        this.adjustAlignment(fieldId);
    }

    /**
     * O popup abre alinhado a esquerda e para BAIXO por padrao. Num campo
     * estreito ou perto da borda de um container que recorta
     * (overflow != visible), isso o deixa cortado. Aqui medimos o primeiro
     * ancestral que recorta, nos dois eixos, e corrigimos: alinhar pela
     * direita (.dk-date-picker--right), abrir para cima (.dk-date-picker--up) ou -
     * quando aquele ancestral e `overflow:hidden`, isto e, nem rolar ate o
     * conteudo cortado e possivel - fugir para `position:fixed` na viewport.
     */
    adjustAlignment(fieldId) {
        const input = document.getElementById(fieldId);
        const wrapper = input && input.closest(SEL_WRAP);
        const picker = document.getElementById('dk-date-picker-' + fieldId);
        if (!wrapper || !picker) {
            return;
        }
        picker.classList.remove('dk-date-picker--right', 'dk-date-picker--up', 'dk-date-picker--fixed');
        picker.style.cssText = '';

        const wrapperRect = wrapper.getBoundingClientRect();
        const pickerWidth = Math.max(wrapperRect.width, picker.offsetWidth || 240, 240);
        const limiteDireito = this.clipLimit(wrapper, 'right');
        if (wrapperRect.left + pickerWidth > limiteDireito) {
            picker.classList.add('dk-date-picker--right');
        }

        const pickerHeight = picker.offsetHeight;
        const limiteInferior = this.clipLimit(wrapper, 'bottom');
        const espacoAbaixo = limiteInferior - wrapperRect.bottom;
        const espacoAcima = wrapperRect.top - this.clipLimit(wrapper, 'top');

        if (espacoAbaixo >= pickerHeight + 4) {
            return;
        }
        if (espacoAcima >= pickerHeight + 4) {
            picker.classList.add('dk-date-picker--up');
            return;
        }
        if (!this.ancestorAllowsScroll(wrapper)) {
            this._fixarNaViewport(picker, wrapperRect, pickerWidth, pickerHeight);
        }
    }

    /**
     * True se o primeiro ancestral que recorta verticalmente deixa rolar ate
     * o conteudo cortado (auto/scroll); false se for hidden/clip. Chegar na
     * viewport sem nenhum ancestral que recorte conta como true (e a rolagem
     * da propria pagina).
     */
    ancestorAllowsScroll(el) {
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
        picker.classList.add('dk-date-picker--fixed');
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
    clipLimit(el, lado) {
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
        const p = document.getElementById('dk-date-picker-' + fieldId);
        if (p) {
            p.classList.remove('dk-date-picker--open');
        }
    }

    renderPicker(fieldId) {
        const state = this.pickerState[fieldId];
        const picker = document.getElementById('dk-date-picker-' + fieldId);
        if (!state || !picker) {
            return;
        }
        const type = state.type;
        let html = '';

        if (type !== TYPE_TIME) {
            html += this.buildCalendarHtml(state);
        }
        if (type !== TYPE_DATE) {
            html += this.buildTimeRowHtml(state);
            html += this.buildActionsHtml();
        }
        picker.innerHTML = html;

        if (type !== TYPE_TIME) {
            picker.querySelector('.dk-date-picker-prev-month').onclick = (e) => {
                e.stopPropagation();
                this.shiftMonth(fieldId, -1);
            };
            picker.querySelector('.dk-date-picker-next-month').onclick = (e) => {
                e.stopPropagation();
                this.shiftMonth(fieldId, 1);
            };
            picker.querySelectorAll('.dk-date-picker-day:not(.dk-date-picker-day--empty)').forEach((btn) => {
                btn.onclick = (e) => {
                    e.stopPropagation();
                    this.pickDay(fieldId, parseInt(btn.dataset.day, 10));
                };
            });
        }

        if (type !== TYPE_DATE) {
            picker.querySelector('.dk-date-picker-hour').onchange = function () {
                state.hour = +this.value;
            };
            picker.querySelector('.dk-date-picker-minute').onchange = function () {
                state.minute = +this.value;
            };
            picker.querySelector('[data-action="now"]').onclick = (e) => {
                e.stopPropagation();
                this.setNow(fieldId);
            };
            picker.querySelector('[data-action="ok"]').onclick = (e) => {
                e.stopPropagation();
                this.commit(fieldId);
            };
        }
    }

    buildCalendarHtml(state) {
        const today = new Date();
        const firstDay = new Date(state.navYear, state.navMonth, 1).getDay();
        const daysInMonth = new Date(state.navYear, state.navMonth + 1, 0).getDate();
        const t = this.texts;

        let html = ''
            + '<div class="dk-date-picker-nav">'
                + '<button type="button" class="dk-date-picker-prev-month" aria-label="'
                    + escapeAttr(t.prevMonth) + '">&#8249;</button>'
                + '<span class="dk-date-picker-month-label">' + escapeHtml(t.months[state.navMonth]) + ' ' + state.navYear + '</span>'
                + '<button type="button" class="dk-date-picker-next-month" aria-label="'
                    + escapeAttr(t.nextMonth) + '">&#8250;</button>'
            + '</div>'
            + '<div class="dk-date-picker-grid">';

        t.weekdays.forEach((d) => {
            html += '<span class="dk-date-picker-weekday">' + escapeHtml(d) + '</span>';
        });
        for (let i = 0; i < firstDay; i++) {
            html += '<span class="dk-date-picker-day dk-date-picker-day--empty"></span>';
        }
        for (let d = 1; d <= daysInMonth; d++) {
            let cls = 'dk-date-picker-day';
            const isToday = d === today.getDate()
                && state.navMonth === today.getMonth()
                && state.navYear === today.getFullYear();
            const isSel = d === state.selDay
                && state.navMonth === state.selMonth
                && state.navYear === state.selYear;
            if (isToday) {
                cls += ' dk-date-picker-day--today';
            }
            if (isSel) {
                cls += ' dk-date-picker-day--selected';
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
            + '<div class="dk-date-picker-time-row">'
                + iconSvg('clock', {classe: 'dk-date-picker-time-icon'})
                + '<select class="dk-date-picker-hour" aria-label="' + escapeAttr(this.texts.hour) + '">'
                    + hourOpts + '</select>'
                + '<span class="dk-date-picker-time-sep">:</span>'
                + '<select class="dk-date-picker-minute" aria-label="' + escapeAttr(this.texts.minute) + '">'
                    + minuteOpts + '</select>'
            + '</div>';
    }

    buildActionsHtml() {
        return ''
            + '<div class="dk-date-picker-actions">'
                + '<button type="button" class="dk-date-picker-btn-link" data-action="now">'
                    + escapeHtml(this.texts.now) + '</button>'
                + '<button type="button" class="dk-date-picker-btn-ok" data-action="ok">'
                    + escapeHtml(this.texts.ok) + '</button>'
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

        if (s.type === TYPE_DATE) {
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
        if (s.type === TYPE_DATETIME) {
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

        if (s.type === TYPE_TIME) {
            val = this.pad(s.hour) + ':' + this.pad(s.minute);
        } else {
            const datePart = this.pad(s.selDay) + '/' + this.pad(s.selMonth + 1) + '/' + s.selYear;
            val = (s.type === TYPE_DATETIME)
                ? datePart + ' ' + this.pad(s.hour) + ':' + this.pad(s.minute)
                : datePart;
        }

        input.value = val;
        const wrap = input.closest(SEL_WRAP);
        if (wrap) {
            wrap.classList.remove('dk-invalid', 'invalid');
        }
        input.dispatchEvent(new Event('change', {bubbles: true}));
        this.closePicker(fieldId);
    }

    /**
     * Normaliza um valor digitado, ou null se invalido.
     * @param {string} raw
     * @param {'date'|'datetime'|'time'} type
     * @returns {string|null}
     */
    parseValue(raw, type) {
        if (!raw) {
            return null;
        }
        if (type === TYPE_TIME) {
            return this.parseTimeOnly(raw);
        }
        if (type === TYPE_DATETIME) {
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
     * @param {'date'|'datetime'|'time'} type
     * @returns {string}
     */
    maskInput(raw, type) {
        let digits = raw.replace(/\D/g, '');

        if (type === TYPE_TIME) {
            digits = digits.slice(0, 4);
            return digits.length >= 3 ? digits.slice(0, 2) + ':' + digits.slice(2) : digits;
        }

        if (type === TYPE_DATETIME) {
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
    nowStr(type) {
        const d = new Date();
        const dataStr = this.pad(d.getDate()) + '/' + this.pad(d.getMonth() + 1) + '/' + d.getFullYear();
        const horaStr = this.pad(d.getHours()) + ':' + this.pad(d.getMinutes());
        if (type === TYPE_TIME) {
            return horaStr;
        }
        if (type === TYPE_DATETIME) {
            return dataStr + ' ' + horaStr;
        }
        return dataStr;
    }
}

DatePicker.TYPE_DATE = TYPE_DATE;
DatePicker.TYPE_DATETIME = TYPE_DATETIME;
DatePicker.TYPE_TIME = TYPE_TIME;
DatePicker.DEFAULT_TEXTS = DEFAULT_TEXTS;

export default DatePicker;
