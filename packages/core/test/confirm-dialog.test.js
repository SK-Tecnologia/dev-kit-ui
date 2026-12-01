import {describe, expect, test, vi} from 'vitest';
import {ConfirmDialog} from '../src/components/confirm-dialog/confirm-dialog.js';
import {tecla} from './helpers.js';

const overlay = () => document.querySelector('[data-dk-confirm-dialog]');
const btn = (acao) => overlay().querySelector(`[data-action="${acao}"]`);
const aberto = () => !overlay().classList.contains('dk-hidden');

describe('resolução da Promise', () => {
    test('confirmar resolve true e fecha', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({title: 'Excluir?'});

        expect(aberto()).toBe(true);
        btn('confirm').click();

        expect(await p).toBe(true);
        expect(aberto()).toBe(false);
    });

    test('cancelar resolve false', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({});

        btn('cancel').click();
        expect(await p).toBe(false);
    });

    test('clique fora (no overlay) resolve false', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({});

        overlay().click();
        expect(await p).toBe(false);
    });

    test('clique dentro do card não fecha', async () => {
        const dialog = new ConfirmDialog();
        let resolvido = false;
        dialog.open({}).then(() => {
            resolvido = true;
        });

        overlay().querySelector('.dk-confirm-card').click();
        await Promise.resolve();

        expect(resolvido).toBe(false);
        expect(aberto()).toBe(true);
        btn('cancel').click();
    });

    test('Escape resolve false', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({});

        tecla(document, 'Escape');
        expect(await p).toBe(false);
    });
});

describe('onlyOk', () => {
    test('esconde o cancelar e troca o rótulo padrão', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({onlyOk: true, title: 'Bloqueado'});

        expect(btn('cancel').classList.contains('dk-hidden')).toBe(true);
        expect(btn('confirm').textContent).toBe('Entendi');

        btn('confirm').click();
        expect(await p).toBe(true);
    });

    test.each([
        ['clique fora', () => overlay().click()],
        ['Escape', () => tecla(document, 'Escape')]
    ])('%s resolve true (não há "cancelar" a escolher)', async (_nome, acao) => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({onlyOk: true});

        acao();
        expect(await p).toBe(true);
    });
});

describe('conteúdo e tema', () => {
    test('usa os textos padrão quando nada é passado', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open();

        expect(overlay().querySelector('.dk-confirm-title').textContent).toBe('Confirmação');
        expect(overlay().querySelector('.dk-confirm-message').textContent).toBe('');
        expect(btn('confirm').textContent).toBe('Confirmar');
        expect(btn('cancel').textContent).toBe('Cancelar');

        btn('cancel').click();
        await p;
    });

    test('textos customizados', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({
            title: 'Reabrir OS?',
            message: 'A OS volta para execução.',
            confirmText: 'Reabrir',
            cancelText: 'Deixar como está'
        });

        expect(overlay().querySelector('.dk-confirm-title').textContent).toBe('Reabrir OS?');
        expect(overlay().querySelector('.dk-confirm-message').textContent).toBe('A OS volta para execução.');
        expect(btn('confirm').textContent).toBe('Reabrir');
        expect(btn('cancel').textContent).toBe('Deixar como está');

        btn('cancel').click();
        await p;
    });

    test('título e mensagem entram como texto, não como HTML', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({title: '<b>x</b>', message: '<img src=x onerror=alert(1)>'});

        expect(overlay().querySelector('.dk-confirm-title').querySelector('b')).toBe(null);
        expect(overlay().querySelector('.dk-confirm-message').querySelector('img')).toBe(null);

        btn('cancel').click();
        await p;
    });

    test.each([
        ['danger', 'dk-confirm-icon--danger', 'dk-confirm-btn-danger'],
        ['warning', 'dk-confirm-icon--warning', 'dk-confirm-btn-primary'],
        ['info', 'dk-confirm-icon--info', 'dk-confirm-btn-primary']
    ])('tipo %s aplica ícone e botão corretos', async (tipo, classeIcone, classeBotao) => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({type: tipo});

        expect(overlay().querySelector('.dk-confirm-icon').className).toContain(classeIcone);
        expect(btn('confirm').className).toContain(classeBotao);
        expect(overlay().querySelector('.dk-confirm-icon svg')).not.toBe(null);

        btn('cancel').click();
        await p;
    });

    test('sem type, cai em warning', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({});

        expect(overlay().querySelector('.dk-confirm-icon').className).toContain('dk-confirm-icon--warning');
        btn('cancel').click();
        await p;
    });
});

describe('reuso do DOM', () => {
    test('cada instância tem o próprio overlay', () => {
        const a = new ConfirmDialog();
        const b = new ConfirmDialog();

        expect(document.querySelectorAll('[data-dk-confirm-dialog]').length).toBe(2);
        expect(a.overlay).not.toBe(b.overlay);
        expect(a.overlay.id).not.toBe(b.overlay.id);
    });

    test('regressão: com duas abertas, um clique resolve só a própria Promise', async () => {
        const a = new ConfirmDialog();
        const b = new ConfirmDialog();
        const ra = vi.fn();
        const pa = a.open({title: 'A'}).then(ra);
        const pb = b.open({title: 'B'});

        b.overlay.querySelector('[data-action="confirm"]').click();
        expect(await pb).toBe(true);
        await Promise.resolve();
        expect(ra).not.toHaveBeenCalled();
        expect(a.isOpen()).toBe(true);

        a.overlay.querySelector('[data-action="cancel"]').click();
        await pa;
        expect(ra).toHaveBeenCalledWith(false);
    });

    test('Escape fecha só o diálogo de cima e para a propagação', async () => {
        const a = new ConfirmDialog();
        const b = new ConfirmDialog();
        const pa = a.open({});
        const pb = b.open({});
        const ouvinte = vi.fn();
        document.body.addEventListener('keydown', ouvinte);

        tecla(document.body, 'Escape');
        expect(await pb).toBe(false);
        expect(a.isOpen()).toBe(true);
        expect(ouvinte).not.toHaveBeenCalled();

        tecla(document.body, 'Escape');
        expect(await pa).toBe(false);
        expect(ouvinte).not.toHaveBeenCalled();

        // Sem diálogo aberto, o Escape segue normalmente.
        tecla(document.body, 'Escape');
        expect(ouvinte).toHaveBeenCalledTimes(1);
    });

    test('o último aberto vai para o topo do body', () => {
        const a = new ConfirmDialog();
        const b = new ConfirmDialog();
        b.open({});
        a.open({});
        expect(document.body.lastElementChild).toBe(a.overlay);
        a.close();
        b.close();
    });

    test('overlay removido por limpeza do body volta no próximo open', async () => {
        const dialog = new ConfirmDialog();
        document.body.innerHTML = '';
        const p = dialog.open({});
        expect(dialog.overlay.isConnected).toBe(true);
        btn('confirm').click();
        expect(await p).toBe(true);
    });

    test('não acumula listener entre aberturas — cada open resolve uma vez só', async () => {
        const dialog = new ConfirmDialog();

        const p1 = dialog.open({});
        btn('cancel').click();
        expect(await p1).toBe(false);

        let vezes = 0;
        const p2 = dialog.open({}).then((r) => {
            vezes++;
            return r;
        });
        btn('confirm').click();
        expect(await p2).toBe(true);

        // Se o listener antigo tivesse ficado, o clique acima teria resolvido
        // a Promise anterior de novo (ou fechado duas vezes).
        btn('confirm').click();
        await Promise.resolve();
        expect(vezes).toBe(1);
    });

    test('Escape depois de fechado não mexe em mais nada', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({});
        btn('confirm').click();
        await p;

        expect(() => tecla(document, 'Escape')).not.toThrow();
        expect(aberto()).toBe(false);
    });
});

describe('ciclo de vida', () => {
    test('isOpen() acompanha open/confirmar', async () => {
        const dialog = new ConfirmDialog();
        expect(dialog.isOpen()).toBe(false);

        const p = dialog.open({});
        expect(dialog.isOpen()).toBe(true);

        btn('confirm').click();
        await p;
        expect(dialog.isOpen()).toBe(false);
    });

    test('close() fecha e resolve false; é seguro sem diálogo aberto', async () => {
        const dialog = new ConfirmDialog();
        expect(() => dialog.close()).not.toThrow();

        const p = dialog.open({});
        dialog.close();

        expect(await p).toBe(false);
        expect(aberto()).toBe(false);
    });

    test('open() com outro diálogo aberto resolve o anterior como false', async () => {
        const dialog = new ConfirmDialog();
        const p1 = dialog.open({title: 'Primeiro'});
        const p2 = dialog.open({title: 'Segundo'});

        expect(await p1).toBe(false);
        expect(overlay().querySelector('.dk-confirm-title').textContent).toBe('Segundo');
        btn('confirm').click();
        expect(await p2).toBe(true);
    });

    test('destroy() fecha e remove o overlay; um open() depois recria', async () => {
        const dialog = new ConfirmDialog();
        const p = dialog.open({});
        dialog.destroy();

        expect(await p).toBe(false);
        expect(overlay()).toBe(null);

        const p2 = dialog.open({});
        expect(aberto()).toBe(true);
        btn('cancel').click();
        expect(await p2).toBe(false);
    });
});
