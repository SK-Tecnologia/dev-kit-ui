import {describe, expect, test} from 'vitest';
import {SkConfirmDialog} from '../src/components/SkConfirmDialog/SkConfirmDialog.js';
import {tecla} from './helpers.js';

const overlay = () => document.getElementById('sk-confirm-dialog-overlay');
const btn = (acao) => overlay().querySelector(`[data-act="${acao}"]`);
const aberto = () => !overlay().classList.contains('sk-hidden');

describe('resolução da Promise', () => {
    test('confirmar resolve true e fecha', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({title: 'Excluir?'});

        expect(aberto()).toBe(true);
        btn('confirmar').click();

        expect(await p).toBe(true);
        expect(aberto()).toBe(false);
    });

    test('cancelar resolve false', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({});

        btn('cancelar').click();
        expect(await p).toBe(false);
    });

    test('clique fora (no overlay) resolve false', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({});

        overlay().click();
        expect(await p).toBe(false);
    });

    test('clique dentro do card não fecha', async () => {
        const dialog = new SkConfirmDialog();
        let resolvido = false;
        dialog.show({}).then(() => {
            resolvido = true;
        });

        overlay().querySelector('.sk-confirm-card').click();
        await Promise.resolve();

        expect(resolvido).toBe(false);
        expect(aberto()).toBe(true);
        btn('cancelar').click();
    });

    test('Escape resolve false', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({});

        tecla(document, 'Escape');
        expect(await p).toBe(false);
    });
});

describe('onlyOk', () => {
    test('esconde o cancelar e troca o rótulo padrão', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({onlyOk: true, title: 'Bloqueado'});

        expect(btn('cancelar').classList.contains('sk-hidden')).toBe(true);
        expect(btn('confirmar').textContent).toBe('Entendi');

        btn('confirmar').click();
        expect(await p).toBe(true);
    });

    test.each([
        ['clique fora', () => overlay().click()],
        ['Escape', () => tecla(document, 'Escape')]
    ])('%s resolve true (não há "cancelar" a escolher)', async (_nome, acao) => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({onlyOk: true});

        acao();
        expect(await p).toBe(true);
    });
});

describe('conteúdo e tema', () => {
    test('usa os textos padrão quando nada é passado', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show();

        expect(overlay().querySelector('.sk-confirm-title').textContent).toBe('Confirmação');
        expect(overlay().querySelector('.sk-confirm-message').textContent).toBe('');
        expect(btn('confirmar').textContent).toBe('Confirmar');
        expect(btn('cancelar').textContent).toBe('Cancelar');

        btn('cancelar').click();
        await p;
    });

    test('textos customizados', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({
            title: 'Reabrir OS?',
            message: 'A OS volta para execução.',
            confirmText: 'Reabrir',
            cancelText: 'Deixar como está'
        });

        expect(overlay().querySelector('.sk-confirm-title').textContent).toBe('Reabrir OS?');
        expect(overlay().querySelector('.sk-confirm-message').textContent).toBe('A OS volta para execução.');
        expect(btn('confirmar').textContent).toBe('Reabrir');
        expect(btn('cancelar').textContent).toBe('Deixar como está');

        btn('cancelar').click();
        await p;
    });

    test('título e mensagem entram como texto, não como HTML', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({title: '<b>x</b>', message: '<img src=x onerror=alert(1)>'});

        expect(overlay().querySelector('.sk-confirm-title').querySelector('b')).toBe(null);
        expect(overlay().querySelector('.sk-confirm-message').querySelector('img')).toBe(null);

        btn('cancelar').click();
        await p;
    });

    test.each([
        ['danger', 'sk-confirm-icon--danger', 'sk-confirm-btn-danger'],
        ['warning', 'sk-confirm-icon--warning', 'sk-confirm-btn-primary'],
        ['info', 'sk-confirm-icon--info', 'sk-confirm-btn-primary']
    ])('tipo %s aplica ícone e botão corretos', async (tipo, classeIcone, classeBotao) => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({type: tipo});

        expect(overlay().querySelector('.sk-confirm-icon').className).toContain(classeIcone);
        expect(btn('confirmar').className).toContain(classeBotao);
        expect(overlay().querySelector('.sk-confirm-icon svg')).not.toBe(null);

        btn('cancelar').click();
        await p;
    });

    test('sem type, cai em warning', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({});

        expect(overlay().querySelector('.sk-confirm-icon').className).toContain('sk-confirm-icon--warning');
        btn('cancelar').click();
        await p;
    });
});

describe('reuso do DOM', () => {
    test('duas instâncias compartilham o mesmo overlay', () => {
        const a = new SkConfirmDialog();
        const b = new SkConfirmDialog();

        expect(document.querySelectorAll('#sk-confirm-dialog-overlay').length).toBe(1);
        expect(a.overlay).toBe(b.overlay);
    });

    test('não acumula listener entre aberturas — cada show resolve uma vez só', async () => {
        const dialog = new SkConfirmDialog();

        const p1 = dialog.show({});
        btn('cancelar').click();
        expect(await p1).toBe(false);

        let vezes = 0;
        const p2 = dialog.show({}).then((r) => {
            vezes++;
            return r;
        });
        btn('confirmar').click();
        expect(await p2).toBe(true);

        // Se o listener antigo tivesse ficado, o clique acima teria resolvido
        // a Promise anterior de novo (ou fechado duas vezes).
        btn('confirmar').click();
        await Promise.resolve();
        expect(vezes).toBe(1);
    });

    test('Escape depois de fechado não mexe em mais nada', async () => {
        const dialog = new SkConfirmDialog();
        const p = dialog.show({});
        btn('confirmar').click();
        await p;

        expect(() => tecla(document, 'Escape')).not.toThrow();
        expect(aberto()).toBe(false);
    });
});
