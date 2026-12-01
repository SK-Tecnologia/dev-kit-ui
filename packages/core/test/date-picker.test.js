import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {DatePicker} from '../src/components/date-picker/date-picker.js';
import {medir, montar, tecla} from './helpers.js';

let picker;

/**
 * Monta o markup que o componente espera e liga o picker.
 * @param {{tipo?: string, valor?: string, id?: string, legado?: boolean}=} o
 */
function montarCampo(o = {}) {
    const id = o.id || 'dt';
    const classeWrap = o.legado ? 'input-cal-wrap' : 'dk-input-cal-wrap';
    const classeBtn = o.legado ? 'btn-cal' : 'dk-btn-cal';
    const wrap = montar(`
        <div class="${classeWrap}">
            <input type="text" id="${id}" value="${o.valor || ''}">
            <button type="button" class="${classeBtn}"></button>
        </div>
    `);
    picker.attachTo(id, o.tipo || 'date');
    return {
        wrap,
        input: wrap.querySelector('input'),
        botao: wrap.querySelector('button'),
        popup: () => document.getElementById('dk-date-picker-' + id)
    };
}

const aberto = (popup) => popup().classList.contains('dk-date-picker--open');
const dias = (popup) => Array.from(popup().querySelectorAll('.dk-date-picker-day:not(.dk-date-picker-day--empty)'));

beforeEach(() => {
    picker = new DatePicker();
});

afterEach(() => {
    picker.destroy();
    vi.useRealTimers();
});

describe('parse e máscara (lógica pura)', () => {
    test.each([
        ['01022026', 'date', '01/02/2026'],
        ['0102', 'date', '01/02'],
        ['01', 'date', '01'],
        ['0102202615', 'datetime', '01/02/2026 15'],
        ['010220261530', 'datetime', '01/02/2026 15:30'],
        ['1530', 'time', '15:30'],
        ['15', 'time', '15']
    ])('maskInput(%s, %s) = %s', (entrada, tipo, esperado) => {
        expect(picker.maskInput(entrada, tipo)).toBe(esperado);
    });

    test('maskInput descarta dígitos além do formato', () => {
        expect(picker.maskInput('0102202699', 'date')).toBe('01/02/2026');
        expect(picker.maskInput('999999', 'time')).toBe('99:99');
    });

    test.each([
        ['01/02/2026', '01/02/2026'],
        ['01-02-2026', '01/02/2026'],
        ['01.02.2026', '01/02/2026'],
        ['01022026', '01/02/2026'],
        ['29/02/2024', '29/02/2024']   // ano bissexto
    ])('parseDateOnly aceita %s', (entrada, esperado) => {
        expect(picker.parseDateOnly(entrada)).toBe(esperado);
    });

    test.each([
        ['31/02/2026', 'dia inexistente no mês'],
        ['29/02/2025', 'bissexto que não é'],
        ['1/2/2026', 'dígitos faltando'],
        ['abc', 'texto'],
        ['', 'vazio'],
        ['010220261', '9 dígitos']
    ])('parseDateOnly recusa %s (%s)', (entrada) => {
        expect(picker.parseDateOnly(entrada)).toBe(null);
    });

    test.each([
        ['15:30', '15:30'],
        ['1530', '15:30'],
        ['00:00', '00:00'],
        ['23:59', '23:59']
    ])('parseTimeOnly aceita %s', (entrada, esperado) => {
        expect(picker.parseTimeOnly(entrada)).toBe(esperado);
    });

    test.each(['24:00', '15:60', '1:30', '', 'xx:yy'])('parseTimeOnly recusa %s', (entrada) => {
        expect(picker.parseTimeOnly(entrada)).toBe(null);
    });

    test('parseValue em datetime exige as duas partes válidas', () => {
        expect(picker.parseValue('01/02/2026 15:30', 'datetime')).toBe('01/02/2026 15:30');
        expect(picker.parseValue('01/02/2026', 'datetime')).toBe('01/02/2026 00:00');
        expect(picker.parseValue('31/02/2026 15:30', 'datetime')).toBe(null);
        expect(picker.parseValue('01/02/2026 99:99', 'datetime')).toBe(null);
    });

    test('parseValue devolve null para vazio', () => {
        expect(picker.parseValue('', 'date')).toBe(null);
    });

    test('nowStr respeita o formato de cada tipo', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 3, 9, 5));

        expect(picker.nowStr('date')).toBe('03/02/2026');
        expect(picker.nowStr('datetime')).toBe('03/02/2026 09:05');
        expect(picker.nowStr('time')).toBe('09:05');
    });
});

describe('ligação ao campo', () => {
    test('cria o popup dentro do wrapper', () => {
        const {wrap, popup} = montarCampo();
        expect(popup()).not.toBe(null);
        expect(popup().parentElement).toBe(wrap);
    });

    test('aceita o markup legado (.input-cal-wrap / .btn-cal)', () => {
        const {botao, popup} = montarCampo({legado: true});
        medir(document.querySelector('.input-cal-wrap'), {top: 10, left: 0, width: 200, height: 40});

        botao.click();
        expect(aberto(popup)).toBe(true);
    });

    test('aceita o elemento em vez do id', () => {
        const wrap = montar('<div class="dk-input-cal-wrap"><input type="text" id="x"><button class="dk-btn-cal"></button></div>');
        picker.attachTo(wrap.querySelector('input'), 'date');

        expect(document.getElementById('dk-date-picker-x')).not.toBe(null);
    });

    test('gera um id quando o input não tem', () => {
        const wrap = montar('<div class="dk-input-cal-wrap"><input type="text"><button class="dk-btn-cal"></button></div>');
        const input = wrap.querySelector('input');
        picker.attachTo(input);

        expect(input.id).toMatch(/^dk-dp-/);
        expect(document.getElementById('dk-date-picker-' + input.id)).not.toBe(null);
    });

    test('tipo desconhecido cai em date e avisa no console uma vez por tipo', () => {
        const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
        montar('<div class="dk-input-cal-wrap"><input type="text" id="a1"><button class="dk-btn-cal"></button></div>');
        montar('<div class="dk-input-cal-wrap"><input type="text" id="a2"><button class="dk-btn-cal"></button></div>');

        picker.attachTo('a1', 'DATA_HORA_TESTE');
        picker.attachTo('a2', 'DATA_HORA_TESTE');
        picker.attachTo('a2', 'datetime');
        picker.attachTo('a1');

        expect(picker.fieldType.a1).toBe('date');
        expect(aviso).toHaveBeenCalledTimes(1);
        expect(aviso.mock.calls[0][0]).toContain('DATA_HORA_TESTE');
        aviso.mockRestore();
    });

    test('attachTo é idempotente — não acumula listener nem popup', () => {
        const {input, popup} = montarCampo();
        const espiao = vi.spyOn(input, 'addEventListener');

        picker.attachTo('dt', 'date');
        picker.attachTo('dt', 'date');

        expect(espiao).not.toHaveBeenCalled();
        expect(document.querySelectorAll('[id^="dk-date-picker-"]').length).toBe(1);
        expect(popup()).not.toBe(null);
    });

    test('input inexistente ou sem wrapper não quebra', () => {
        expect(() => picker.attachTo('nao-existe')).not.toThrow();

        montar('<div><input type="text" id="solto"></div>');
        expect(() => picker.attachTo('solto')).not.toThrow();
    });

    test('tipo inválido cai em date', () => {
        const {input} = montarCampo({tipo: 'QUALQUER'});
        input.value = '0102';
        input.dispatchEvent(new Event('input', {bubbles: true}));

        expect(input.value).toBe('01/02');
    });
});

describe('digitação', () => {
    test('mascara enquanto digita', () => {
        const {input} = montarCampo();

        input.value = '01022026';
        input.dispatchEvent(new Event('input', {bubbles: true}));

        expect(input.value).toBe('01/02/2026');
    });

    test('blur com valor inválido marca o wrapper', () => {
        const {wrap, input} = montarCampo();

        input.value = '31/02/2026';
        input.dispatchEvent(new Event('blur'));

        expect(wrap.classList.contains('dk-invalid')).toBe(true);
        // a classe legada vai junto, para o CSS das telas antigas continuar valendo
        expect(wrap.classList.contains('invalid')).toBe(true);
    });

    test('blur com valor válido normaliza e limpa o erro', () => {
        const {wrap, input} = montarCampo();

        input.value = '31/02/2026';
        input.dispatchEvent(new Event('blur'));
        input.value = '1.2.2026';            // separador solto, mas dígitos faltando
        input.dispatchEvent(new Event('blur'));
        expect(wrap.classList.contains('dk-invalid')).toBe(true);

        input.value = '01.02.2026';
        input.dispatchEvent(new Event('blur'));

        expect(input.value).toBe('01/02/2026');
        expect(wrap.classList.contains('dk-invalid')).toBe(false);
    });

    test('blur com campo vazio não marca erro', () => {
        const {wrap, input} = montarCampo();

        input.value = '';
        input.dispatchEvent(new Event('blur'));

        expect(wrap.classList.contains('dk-invalid')).toBe(false);
    });

    test('tecla "h" preenche com agora e dispara change', () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 3, 9, 5));
        const {input} = montarCampo({tipo: 'datetime'});
        const aoMudar = vi.fn();
        input.addEventListener('change', aoMudar);

        tecla(input, 'h');

        expect(input.value).toBe('03/02/2026 09:05');
        expect(aoMudar).toHaveBeenCalledTimes(1);
    });

    test('campo desabilitado ignora digitação', () => {
        const {input} = montarCampo();
        input.disabled = true;

        input.value = '01022026';
        input.dispatchEvent(new Event('input', {bubbles: true}));

        expect(input.value).toBe('01022026');
    });
});

describe('calendário', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15, 10, 30)); // 15/02/2026
    });

    test('abrir mostra o mês corrente e o dia de hoje marcado', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});

        botao.click();

        expect(aberto(popup)).toBe(true);
        expect(popup().querySelector('.dk-date-picker-month-label').textContent).toBe('Fevereiro 2026');
        expect(dias(popup).length).toBe(28);
        expect(popup().querySelector('.dk-date-picker-day--today').textContent).toBe('15');
    });

    test('abre no mês do valor já preenchido', () => {
        const {wrap, botao, popup} = montarCampo({valor: '10/07/2025'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});

        botao.click();

        expect(popup().querySelector('.dk-date-picker-month-label').textContent).toBe('Julho 2025');
        expect(popup().querySelector('.dk-date-picker-day--selected').textContent).toBe('10');
    });

    test('setas navegam entre meses e viram o ano', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();

        popup().querySelector('.dk-date-picker-prev-month').click();
        expect(popup().querySelector('.dk-date-picker-month-label').textContent).toBe('Janeiro 2026');

        popup().querySelector('.dk-date-picker-prev-month').click();
        expect(popup().querySelector('.dk-date-picker-month-label').textContent).toBe('Dezembro 2025');

        popup().querySelector('.dk-date-picker-next-month').click();
        expect(popup().querySelector('.dk-date-picker-month-label').textContent).toBe('Janeiro 2026');
    });

    test('clicar num dia em date grava e fecha', () => {
        const {wrap, input, botao, popup} = montarCampo();
        const aoMudar = vi.fn();
        input.addEventListener('change', aoMudar);
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();

        dias(popup)[9].click();   // dia 10

        expect(input.value).toBe('10/02/2026');
        expect(aberto(popup)).toBe(false);
        expect(aoMudar).toHaveBeenCalledTimes(1);
    });

    test('clicar no botão de novo fecha', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});

        botao.click();
        botao.click();

        expect(aberto(popup)).toBe(false);
    });

    test('clique fora fecha', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();

        document.body.click();

        expect(aberto(popup)).toBe(false);
    });

    test('Escape fecha', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();

        tecla(document, 'Escape');

        expect(aberto(popup)).toBe(false);
    });

    test('campo desabilitado não abre', () => {
        const {input, botao, popup} = montarCampo();
        input.disabled = true;

        botao.click();

        expect(aberto(popup)).toBe(false);
    });
});

describe('datetime e time', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15, 10, 30));
    });

    test('datetime mostra calendário + linha de hora + ações', () => {
        const {wrap, botao, popup} = montarCampo({tipo: 'datetime'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});

        botao.click();

        expect(popup().querySelector('.dk-date-picker-grid')).not.toBe(null);
        expect(popup().querySelector('.dk-date-picker-hour')).not.toBe(null);
        expect(popup().querySelector('[data-action="ok"]')).not.toBe(null);
        expect(popup().querySelector('.dk-date-picker-time-icon')).not.toBe(null);
    });

    test('time esconde o calendário', () => {
        const {wrap, botao, popup} = montarCampo({tipo: 'time'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});

        botao.click();

        expect(popup().querySelector('.dk-date-picker-grid')).toBe(null);
        expect(popup().querySelector('.dk-date-picker-hour')).not.toBe(null);
    });

    test('em datetime, clicar num dia NÃO fecha (falta a hora)', () => {
        const {wrap, input, botao, popup} = montarCampo({tipo: 'datetime'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();

        dias(popup)[9].click();

        expect(aberto(popup)).toBe(true);
        expect(input.value).toBe('');
        expect(popup().querySelector('.dk-date-picker-day--selected').textContent).toBe('10');
    });

    test('OK grava data e hora juntas', () => {
        const {wrap, input, botao, popup} = montarCampo({tipo: 'datetime'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();
        dias(popup)[9].click();

        const hora = popup().querySelector('.dk-date-picker-hour');
        hora.value = '8';
        hora.dispatchEvent(new Event('change'));
        const minuto = popup().querySelector('.dk-date-picker-minute');
        minuto.value = '45';
        minuto.dispatchEvent(new Event('change'));

        popup().querySelector('[data-action="ok"]').click();

        expect(input.value).toBe('10/02/2026 08:45');
        expect(aberto(popup)).toBe(false);
    });

    test('OK em time grava só a hora', () => {
        const {wrap, input, botao, popup} = montarCampo({tipo: 'time'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();

        popup().querySelector('[data-action="ok"]').click();

        expect(input.value).toBe('10:30');   // hora corrente, pré-selecionada
    });

    test('"Agora" preenche data e hora atuais sem fechar', () => {
        const {wrap, botao, popup} = montarCampo({tipo: 'datetime', valor: '01/01/2020 00:00'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});
        botao.click();

        popup().querySelector('[data-action="now"]').click();

        expect(aberto(popup)).toBe(true);
        expect(popup().querySelector('.dk-date-picker-month-label').textContent).toBe('Fevereiro 2026');
        expect(popup().querySelector('.dk-date-picker-hour').value).toBe('10');
        expect(popup().querySelector('.dk-date-picker-minute').value).toBe('30');
    });

    test('abre com a hora do valor existente', () => {
        const {wrap, botao, popup} = montarCampo({tipo: 'time', valor: '07:15'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});

        botao.click();

        expect(popup().querySelector('.dk-date-picker-hour').value).toBe('7');
        expect(popup().querySelector('.dk-date-picker-minute').value).toBe('15');
    });
});

describe('posicionamento', () => {
    /**
     * Envolve o wrapper num ancestral com overflow controlado.
     * Declaramos `overflow-x`/`overflow-y` em vez do shorthand porque o jsdom
     * não expande shorthand em getComputedStyle, e o componente lê os dois
     * eixos separadamente.
     */
    function comAncestral(overflow, rect) {
        const caixa = montar(`<div style="overflow-x:${overflow};overflow-y:${overflow}"></div>`);
        const wrap = document.createElement('div');
        wrap.className = 'dk-input-cal-wrap';
        wrap.innerHTML = '<input type="text" id="dt"><button class="dk-btn-cal"></button>';
        caixa.appendChild(wrap);
        medir(caixa, rect);
        picker.attachTo('dt', 'date');
        return {caixa, wrap, botao: wrap.querySelector('button'), popup: () => document.getElementById('dk-date-picker-dt')};
    }

    test('sem aperto, abre para baixo e alinhado à esquerda', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 10, left: 0, width: 300, height: 40});
        botao.click();
        medir(popup(), {height: 300});

        expect(popup().classList.contains('dk-date-picker--right')).toBe(false);
        expect(popup().classList.contains('dk-date-picker--up')).toBe(false);
    });

    test('alinha à direita quando estoura o limite direito', () => {
        const {wrap, botao, popup} = montarCampo();
        // jsdom: clientWidth = 1024. Campo estreito encostado na borda.
        medir(wrap, {top: 10, left: 900, width: 100, height: 40});
        botao.click();

        expect(popup().classList.contains('dk-date-picker--right')).toBe(true);
    });

    test('abre para cima quando não cabe abaixo mas cabe acima', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 600, left: 0, width: 300, height: 40});
        // o popup é medido depois de aberto; forçamos uma altura grande
        const el = document.getElementById('dk-date-picker-dt');
        medir(el, {height: 300});

        botao.click();

        expect(popup().classList.contains('dk-date-picker--up')).toBe(true);
    });

    test('foge para a viewport quando o ancestral é overflow:hidden e não cabe', () => {
        const {wrap, botao, popup} = comAncestral('hidden', {top: 0, left: 0, width: 400, height: 120});
        medir(wrap, {top: 60, left: 10, width: 300, height: 40});
        medir(document.getElementById('dk-date-picker-dt'), {height: 300});

        botao.click();

        expect(popup().classList.contains('dk-date-picker--fixed')).toBe(true);
        expect(popup().style.position).toBe('fixed');
        expect(popup().style.left).toBe('10px');
    });

    test('ancestral rolável não vira posição fixa (dá para rolar até o popup)', () => {
        const {wrap, botao, popup} = comAncestral('auto', {top: 0, left: 0, width: 400, height: 120});
        medir(wrap, {top: 60, left: 10, width: 300, height: 40});
        medir(document.getElementById('dk-date-picker-dt'), {height: 300});

        botao.click();

        expect(popup().classList.contains('dk-date-picker--fixed')).toBe(false);
    });

    test('reabrir limpa as classes de posicionamento da vez anterior', () => {
        const {wrap, botao, popup} = montarCampo();
        medir(wrap, {top: 10, left: 900, width: 100, height: 40});
        botao.click();
        expect(popup().classList.contains('dk-date-picker--right')).toBe(true);

        botao.click();                                       // fecha
        medir(wrap, {top: 10, left: 0, width: 300, height: 40});
        botao.click();                                       // abre folgado

        expect(popup().classList.contains('dk-date-picker--right')).toBe(false);
    });
});

describe('ciclo de vida', () => {
    test('abrir um campo fecha o outro', () => {
        const a = montarCampo({id: 'dtA'});
        const b = montarCampo({id: 'dtB'});
        medir(a.wrap, {top: 10, left: 0, width: 200, height: 40});
        medir(b.wrap, {top: 100, left: 0, width: 200, height: 40});

        a.botao.click();
        b.botao.click();

        expect(aberto(a.popup)).toBe(false);
        expect(aberto(b.popup)).toBe(true);
    });

    test('destroy() remove os popups e solta os listeners', () => {
        const {input, botao} = montarCampo();

        picker.destroy();

        expect(document.querySelectorAll('[id^="dk-date-picker-"]').length).toBe(0);
        expect(picker.activePickers.size).toBe(0);

        // Depois de destruir, digitar não é mais mascarado.
        input.value = '01022026';
        input.dispatchEvent(new Event('input', {bubbles: true}));
        expect(input.value).toBe('01022026');
        expect(() => botao.click()).not.toThrow();
    });

    test('destroy() sem nenhum campo ligado é inofensivo', () => {
        expect(() => new DatePicker().destroy()).not.toThrow();
    });

    test('expõe as constantes de tipo', () => {
        expect(DatePicker.TYPE_DATE).toBe('date');
        expect(DatePicker.TYPE_DATETIME).toBe('datetime');
        expect(DatePicker.TYPE_TIME).toBe('time');
    });
});

describe('textos', () => {
    test('options.texts sobrescreve meses e botões', () => {
        picker.destroy();
        picker = new DatePicker({texts: {months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], now: 'Now'}});
        vi.useFakeTimers();
        vi.setSystemTime(new Date(2026, 1, 15, 10, 30));
        const {wrap, botao, popup} = montarCampo({tipo: 'datetime'});
        medir(wrap, {top: 10, left: 0, width: 200, height: 40});

        botao.click();

        expect(popup().querySelector('.dk-date-picker-month-label').textContent).toBe('Feb 2026');
        expect(popup().querySelector('[data-action="now"]').textContent).toBe('Now');
        expect(popup().querySelector('[data-action="ok"]').textContent).toBe('OK');
    });
});

describe('regressão: input recriado com o mesmo id', () => {
    test('religa o calendário quando o host redesenha o campo', () => {
        const host = montar('<div></div>');
        const html = '<div class="dk-input-cal-wrap"><input type="text" id="dtR">'
            + '<button type="button" class="dk-btn-cal"></button></div>';
        host.innerHTML = html;
        picker.attachTo('dtR');

        host.innerHTML = html; // redesenho: mesmo id, elemento novo
        picker.attachTo('dtR');

        const input = document.getElementById('dtR');
        const popup = document.getElementById('dk-date-picker-dtR');
        expect(popup).not.toBe(null);
        expect(popup.parentElement).toBe(input.parentElement);

        input.value = '01022026';
        input.dispatchEvent(new Event('input', {bubbles: true}));
        expect(input.value).toBe('01/02/2026');

        medir(input.parentElement, {top: 10, left: 0, width: 200, height: 40});
        input.parentElement.querySelector('button').click();
        expect(popup.classList.contains('dk-date-picker--open')).toBe(true);
    });

    test('solta os listeners do elemento antigo ao religar', () => {
        const {input: antigo} = montarCampo({id: 'dtS'});
        const espiao = vi.spyOn(antigo, 'removeEventListener');
        antigo.parentElement.remove();

        montarCampo({id: 'dtS'});

        expect(espiao).toHaveBeenCalled();
    });

    test('input sem wrapper não fica marcado: o attachTo seguinte liga', () => {
        const solto = montar('<div><input type="text" id="dtT"></div>');
        picker.attachTo('dtT');
        expect(document.getElementById('dk-date-picker-dtT')).toBe(null);

        solto.innerHTML = '<div class="dk-input-cal-wrap"><input type="text" id="dtT">'
            + '<button type="button" class="dk-btn-cal"></button></div>';
        picker.attachTo('dtT');

        expect(document.getElementById('dk-date-picker-dtT')).not.toBe(null);
    });
});
