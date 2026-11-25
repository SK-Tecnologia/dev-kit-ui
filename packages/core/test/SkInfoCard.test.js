import {describe, expect, test} from 'vitest';
import {SkInfoCard} from '../src/components/SkInfoCard/SkInfoCard.js';

function montarCard(opts) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const card = new SkInfoCard(container);
    card.mount(opts);
    return {card, container};
}

describe('render', () => {
    test('monta o chassi com título e corpo', () => {
        const {container} = montarCard({titulo: 'Conflitos', corpoHtml: '<p>Nenhum</p>'});

        expect(container.querySelector('.sk-info-card')).not.toBe(null);
        expect(container.querySelector('.sk-info-card-titulo span').textContent).toBe('Conflitos');
        expect(container.querySelector('.sk-info-card-corpo').innerHTML).toBe('<p>Nenhum</p>');
    });

    test('sem ícone, não renderiza svg no título', () => {
        const {container} = montarCard({titulo: 'T', corpoHtml: ''});
        expect(container.querySelector('.sk-info-card-titulo svg')).toBe(null);
    });

    test('com ícone, renderiza SVG inline', () => {
        const {container} = montarCard({icone: 'info', titulo: 'T', corpoHtml: ''});

        const svg = container.querySelector('.sk-info-card-icone');
        expect(svg).not.toBe(null);
        expect(svg.tagName.toLowerCase()).toBe('svg');
        expect(container.querySelector('ion-icon')).toBe(null);
    });

    test('ícone desconhecido não quebra o card', () => {
        const {container} = montarCard({icone: 'nao-existe', titulo: 'T', corpoHtml: 'x'});

        expect(container.querySelector('.sk-info-card')).not.toBe(null);
        expect(container.querySelector('.sk-info-card-titulo svg')).toBe(null);
    });

    test('aceita nome de ícone do Ionicons via alias', () => {
        const {container} = montarCard({icone: 'information-circle-outline', titulo: 'T', corpoHtml: ''});
        expect(container.querySelector('.sk-info-card-icone')).not.toBe(null);
    });

    test('acoesHtml aparece no header; sem ele, a área não existe', () => {
        const {container} = montarCard({
            titulo: 'T',
            corpoHtml: '',
            acoesHtml: '<button id="limpar">Limpar</button>'
        });
        expect(container.querySelector('.sk-info-card-acoes #limpar')).not.toBe(null);

        const {container: c2} = montarCard({titulo: 'T', corpoHtml: ''});
        expect(c2.querySelector('.sk-info-card-acoes')).toBe(null);
    });

    test('corpo ausente vira corpo vazio (o CSS cuida do estado vazio)', () => {
        const {container} = montarCard({titulo: 'T'});
        expect(container.querySelector('.sk-info-card-corpo').innerHTML).toBe('');
    });
});

describe('remontagem', () => {
    test('mount de novo substitui o conteúdo, não acumula', () => {
        const {card, container} = montarCard({titulo: 'Antes', corpoHtml: '<p>a</p>'});

        card.mount({titulo: 'Depois', corpoHtml: '<p>b</p>'});

        expect(container.querySelectorAll('.sk-info-card').length).toBe(1);
        expect(container.querySelector('.sk-info-card-titulo span').textContent).toBe('Depois');
        expect(container.querySelector('.sk-info-card-corpo').innerHTML).toBe('<p>b</p>');
    });

    test('trocar o container em tempo de execução funciona', () => {
        const {card} = montarCard({titulo: 'T', corpoHtml: 'x'});
        const outro = document.createElement('div');
        document.body.appendChild(outro);

        card.container = outro;
        card.mount({titulo: 'Outro', corpoHtml: 'y'});

        expect(outro.querySelector('.sk-info-card-titulo span').textContent).toBe('Outro');
    });

    test('sem container, mount não quebra', () => {
        expect(() => new SkInfoCard(null).mount({titulo: 'T', corpoHtml: ''})).not.toThrow();
    });
});
