import {
    ColorPicker, isValidHex, hexToRgba, rgbToHsv, clearRecentColors, DEFAULT_COLOR_PALETTE
} from '@sk-tecnologia/dev-kit-ui';
import {
    h, p, nota, secao, sub, badge, cabecalho, demo,
    consoleEventos, controles, tabelaApi, tabelaMetodos, lista
} from '../ui.js';

const STORAGE_KEY = 'dk-docs.color-picker';

export default {
    id: 'color-picker',
    nome: 'ColorPicker',
    grupo: 'Formulário',
    status: 'portado',
    resumo: 'Popover de cor livre: saturação/brilho, matiz, opacidade, hex, conta-gotas e últimas cores.',

    render() {
        const log = consoleEventos();
        const picker = new ColorPicker();
        this._picker = picker;

        let cor = '#3b82f6';
        const knobs = controles([
            {chave: 'alpha', rotulo: 'alpha (opacidade)', tipo: 'bool', valor: true},
            {chave: 'showRecent', rotulo: 'showRecent', tipo: 'bool', valor: true}
        ], () => picker.close());

        const amostra = h('span', {
            style: 'display:block;width:24px;height:24px;border-radius:6px;border:1px solid rgba(0,0,0,.08)'
        });
        const rotulo = h('span', {style: 'font-family:ui-monospace,monospace;font-size:12px'});
        const botao = h('button.dk-color-input', {type: 'button'},
            h('span.dk-color-input-swatch', amostra), rotulo);

        const previa = h('div', {
            style: 'margin-top:16px;height:64px;border-radius:12px;border:1px solid var(--dk-border);'
                + 'display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;'
                + 'text-shadow:0 1px 2px rgba(0,0,0,.4)',
            texto: 'Prévia'
        });

        function pintar() {
            amostra.style.backgroundColor = cor;
            rotulo.textContent = cor;
            previa.style.backgroundColor = cor;
        }
        pintar();

        botao.addEventListener('click', () => {
            if (picker.isOpen()) {
                picker.close();
                return;
            }
            picker.open({
                anchorEl: botao,
                value: cor,
                alpha: knobs.valores.alpha,
                showRecent: knobs.valores.showRecent,
                storageKey: STORAGE_KEY,
                onChange: (hex) => {
                    cor = hex;
                    pintar();
                    log.log('onChange(' + JSON.stringify(hex) + ')');
                },
                onClose: (hex) => log.log('onClose(' + JSON.stringify(hex) + ')')
            });
        });

        const limpar = h('button.doc-chip', {type: 'button', texto: 'limpar últimas cores'});
        limpar.addEventListener('click', () => {
            clearRecentColors({storageKey: STORAGE_KEY});
            log.log('clearRecentColors()');
        });

        const rgba = hexToRgba('#3b82f680');
        const hsv = rgbToHsv(rgba);

        return h('article.doc-pagina',
            cabecalho({
                grupo: 'Formulário',
                titulo: 'ColorPicker',
                lead: 'Seletor de cor livre pendurado no <code>body</code> e ancorado no botão que o abriu: quadrado de '
                    + 'saturação/brilho, slider de matiz, slider de opacidade, campo hex, conta-gotas (quando o navegador '
                    + 'tem <code>EyeDropper</code>) e "Últimas cores" persistidas em <code>localStorage</code>.',
                badges: [
                    badge('✓ portado', 'ok'),
                    badge('position: fixed no body', 'info'),
                    badge('Pointer Events'),
                    badge('62 + 72 + 280 LOC na origem')
                ]
            }),

            secao('Demonstração',
                p('Clique na amostra. Arraste no quadrado e nos sliders, digite um hex, ou use as setas do teclado com '
                    + 'um slider focado (Shift = passo maior). A cor só entra nas últimas cores se você mudou algo.'),
                demo({
                    titulo: 'ColorPicker',
                    xadrez: true,
                    acoes: [limpar],
                    conteudo: h('div', botao, previa),
                    controles: knobs.el,
                    log: log.el,
                    codigo: [
                        {rotulo: 'vanilla', codigo: `
import {ColorPicker} from '@sk-tecnologia/dev-kit-ui';

const picker = new ColorPicker();

botaoCor.addEventListener('click', () => {
    picker.open({
        anchorEl: botaoCor,
        value: registro.cor,               // '#3b82f6' ou '#3b82f680'
        storageKey: 'minhaTela.cores',     // últimas cores desta tela
        onChange: (hex) => aplicarPrevia(hex),
        onClose: (hex) => salvar(hex)
    });
});
`},
                        {rotulo: 'react', codigo: `
import {ColorInput, useColorPicker} from '@sk-tecnologia/dev-kit-ui-react';

// caso comum: botão com amostra
const [cor, setCor] = useState('#3b82f6');
<ColorInput value={cor} onChange={setCor} storageKey="minhaTela.cores" />

// ancorado num elemento seu
const picker = useColorPicker();
<button onClick={(e) => picker.open({anchorEl: e.currentTarget, value: cor, onChange: setCor})} />
`}
                    ]
                })
            ),

            secao('Comportamento',
                lista([
                    '<strong>Um aberto por vez</strong> na página: abrir outro ColorPicker fecha o anterior.',
                    '<strong>Clique fora</strong> e <strong>Escape</strong> fecham; clicar na âncora não fecha (o host decide se alterna).',
                    '<strong>Scroll e resize reposicionam</strong>. Abre abaixo da âncora; sobe quando não cabe.',
                    '<code>onChange</code> só dispara quando o hex muda de fato — arrastar sem mudar a cor não gera evento.',
                    'Sem nada salvo, as últimas cores mostram a <code>palette</code> (padrão: <code>DEFAULT_COLOR_PALETTE</code>, '
                        + DEFAULT_COLOR_PALETTE.length + ' cores).'
                ])
            ),

            secao('API',
                sub('Métodos'),
                tabelaMetodos([
                    {nome: 'new ColorPicker()', retorno: 'ColorPicker', desc: 'Uma instância serve a tela inteira — o popover é criado a cada <code>open()</code>.'},
                    {nome: 'picker.open(options)', desc: 'Fecha o anterior (seu ou de outra instância), monta e posiciona.'},
                    {nome: 'picker.close()', desc: 'Remove o popover, grava a cor nas últimas (se mudou) e chama <code>onClose</code>.'},
                    {nome: 'picker.isOpen()', retorno: 'boolean', desc: '—'},
                    {nome: 'picker.getValue()', retorno: 'string', desc: 'Última cor emitida.'},
                    {nome: 'picker.destroy()', desc: 'Fecha e solta tudo.'}
                ]),
                sub('options'),
                tabelaApi([
                    {nome: 'anchorEl', tipo: 'HTMLElement', padrao: '—', obrigatorio: true, desc: 'De onde sai a posição.'},
                    {nome: 'value', tipo: 'string', padrao: "'#3b82f6'", desc: '<code>#rgb</code>, <code>#rrggbb</code> ou <code>#rrggbbaa</code>. Inválido cai no padrão.'},
                    {nome: 'onChange', tipo: '(hex) =&gt; void', padrao: '—', desc: 'A cada mudança de cor.'},
                    {nome: 'onClose', tipo: '(hex) =&gt; void', padrao: '—', desc: 'Ao fechar, com a cor final.'},
                    {nome: 'alpha', tipo: 'boolean', padrao: 'true', desc: '<code>false</code> esconde a opacidade; o valor sai sempre <code>#rrggbb</code>.'},
                    {nome: 'palette', tipo: 'string[]', padrao: 'DEFAULT_COLOR_PALETTE', desc: 'Semente das últimas cores enquanto não houver nada salvo.'},
                    {nome: 'storageKey', tipo: 'string', padrao: "'dk-color-picker-recent'", desc: 'Chave do <code>localStorage</code> das últimas cores.'},
                    {nome: 'maxRecent', tipo: 'number', padrao: '16', desc: 'Quantas cores guardar.'},
                    {nome: 'showRecent', tipo: 'boolean', padrao: 'true', desc: 'Mostra a seção de últimas cores.'},
                    {nome: 'texts', tipo: 'Object', padrao: '—', desc: 'Textos: <code>title, saturation, hue, opacity, hex, eyedropper, recent</code>.'}
                ]),
                sub('colorUtils (funções puras)'),
                tabelaMetodos([
                    {nome: 'isValidHex(v)', retorno: 'boolean', desc: 'isValidHex("#3b82f680") → ' + isValidHex('#3b82f680')},
                    {nome: 'normalizeHex(hex)', retorno: 'string|null', desc: '<code>#ABC</code> → <code>#aabbcc</code>.'},
                    {nome: 'hexToRgba(hex)', retorno: '{r,g,b,a}', desc: 'hexToRgba("#3b82f680") → <code>' + JSON.stringify({...rgba, a: +rgba.a.toFixed(2)}) + '</code>'},
                    {nome: 'rgbaToHex({r,g,b,a})', retorno: 'string', desc: 'Omite o alfa quando opaco.'},
                    {nome: 'rgbToHsv({r,g,b})', retorno: '{h,s,v}', desc: 'h 0–360, s/v 0–100. Ex.: h=' + Math.round(hsv.h) + ', s=' + Math.round(hsv.s) + ', v=' + Math.round(hsv.v) + '.'},
                    {nome: 'hsvToRgb({h,s,v})', retorno: '{r,g,b}', desc: 'Inverso (não arredondado).'},
                    {nome: 'hexToHsv / hsvToHex', retorno: '—', desc: 'Atalhos.'},
                    {nome: 'getRecentColors / addRecentColor / clearRecentColors', retorno: '—', desc: 'Últimas cores por <code>{storageKey, palette, maxRecent}</code>.'}
                ])
            ),

            secao('Notas de porte',
                p('Veio de três arquivos do DRE (<code>SkColorUtils</code>, <code>SkColorPalette</code>, '
                    + '<code>SkColorPickerPopover</code>), em ES module solto com classes Tailwind. A função '
                    + '<code>abrirColorPicker(gatilho, cor, onChange)</code> virou a classe com '
                    + '<code>open/close/isOpen/destroy</code>.'),
                nota('As cores legadas <code>"1".."6"</code> (formato antigo de CORTITULO/CORCELULA do DRE) e o '
                    + '<code>resolverCor</code> ficaram de fora: são formato de dado do produto, não do seletor. '
                    + 'A chave fixa <code>dre_cores_recentes</code> virou <code>storageKey</code>.')
            )
        );
    },

    destruir() {
        if (this._picker) {
            this._picker.destroy();
            this._picker = null;
        }
    }
};
