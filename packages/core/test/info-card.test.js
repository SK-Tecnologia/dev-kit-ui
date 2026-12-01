import {describe, expect, test} from 'vitest';
import {InfoCard} from '../src/components/info-card/info-card.js';

function montarCard(opts) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const card = new InfoCard(opts);
    card.mount(container);
    return {card, container};
}

describe('render', () => {
    test('monta o chassi com título e corpo', () => {
        const {container} = montarCard({title: 'Conflitos', bodyHtml: '<p>Nenhum</p>'});

        expect(container.querySelector('.dk-info-card')).not.toBe(null);
        expect(container.querySelector('.dk-info-card-title span').textContent).toBe('Conflitos');
        expect(container.querySelector('.dk-info-card-body').innerHTML).toBe('<p>Nenhum</p>');
    });

    test('sem ícone, não renderiza svg no título', () => {
        const {container} = montarCard({title: 'T', bodyHtml: ''});
        expect(container.querySelector('.dk-info-card-title svg')).toBe(null);
    });

    test('com ícone, renderiza SVG inline', () => {
        const {container} = montarCard({icon: 'info', title: 'T', bodyHtml: ''});

        const svg = container.querySelector('.dk-info-card-icon');
        expect(svg).not.toBe(null);
        expect(svg.tagName.toLowerCase()).toBe('svg');
        expect(container.querySelector('ion-icon')).toBe(null);
    });

    test('ícone desconhecido não quebra o card', () => {
        const {container} = montarCard({icon: 'nao-existe', title: 'T', bodyHtml: 'x'});

        expect(container.querySelector('.dk-info-card')).not.toBe(null);
        expect(container.querySelector('.dk-info-card-title svg')).toBe(null);
    });

    test('aceita nome de ícone do Ionicons via alias', () => {
        const {container} = montarCard({icon: 'information-circle-outline', title: 'T', bodyHtml: ''});
        expect(container.querySelector('.dk-info-card-icon')).not.toBe(null);
    });

    test('actionsHtml aparece no header; sem ele, a área não existe', () => {
        const {container} = montarCard({
            title: 'T',
            bodyHtml: '',
            actionsHtml: '<button id="limpar">Limpar</button>'
        });
        expect(container.querySelector('.dk-info-card-actions #limpar')).not.toBe(null);

        const {container: c2} = montarCard({title: 'T', bodyHtml: ''});
        expect(c2.querySelector('.dk-info-card-actions')).toBe(null);
    });

    test('corpo ausente vira corpo vazio (o CSS cuida do estado vazio)', () => {
        const {container} = montarCard({title: 'T'});
        expect(container.querySelector('.dk-info-card-body').innerHTML).toBe('');
    });
});

describe('emptyText', () => {
    test('o corpo leva o texto de vazio padrão em data-empty-text', () => {
        const {container} = montarCard({title: 'T'});
        expect(container.querySelector('.dk-info-card-body').getAttribute('data-empty-text')).toBe('Nenhuma informação.');
    });

    test('emptyText sobrescreve e é escapado no atributo', () => {
        const {container} = montarCard({title: 'T', emptyText: 'Sem "dados"'});
        expect(container.querySelector('.dk-info-card-body').getAttribute('data-empty-text')).toBe('Sem "dados"');
    });
});

describe('remontagem', () => {
    test('mount de novo substitui o conteúdo, não acumula', () => {
        const {card, container} = montarCard({title: 'Antes', bodyHtml: '<p>a</p>'});

        card.options = {title: 'Depois', bodyHtml: '<p>b</p>'};
        card.mount();

        expect(container.querySelectorAll('.dk-info-card').length).toBe(1);
        expect(container.querySelector('.dk-info-card-title span').textContent).toBe('Depois');
        expect(container.querySelector('.dk-info-card-body').innerHTML).toBe('<p>b</p>');
    });

    test('trocar o container em tempo de execução funciona', () => {
        const {card} = montarCard({title: 'T', bodyHtml: 'x'});
        const outro = document.createElement('div');
        document.body.appendChild(outro);

        card.options = {title: 'Outro', bodyHtml: 'y'};
        card.mount(outro);

        expect(outro.querySelector('.dk-info-card-title span').textContent).toBe('Outro');
    });

    test('sem container, mount não quebra', () => {
        expect(() => new InfoCard({title: 'T', bodyHtml: ''}).mount()).not.toThrow();
    });

    test('destroy() limpa o container e é seguro repetir', () => {
        const {card, container} = montarCard({title: 'T', bodyHtml: 'x'});

        card.destroy();

        expect(container.innerHTML).toBe('');
        expect(() => card.destroy()).not.toThrow();
    });
});

describe('escape do título', () => {
    test('regressão: title é texto, não HTML', () => {
        const container = document.createElement('div');
        document.body.appendChild(container);
        new InfoCard({title: '<img src=x onerror="alert(1)"> A & B', bodyHtml: '<b>cru</b>'}).mount(container);

        const span = container.querySelector('.dk-info-card-title span');
        expect(span.querySelector('img')).toBe(null);
        expect(span.textContent).toBe('<img src=x onerror="alert(1)"> A & B');
        // bodyHtml continua HTML cru por contrato
        expect(container.querySelector('.dk-info-card-body b')).not.toBe(null);
    });
});
