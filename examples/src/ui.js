/**
 * ui.js
 * ----------------------------------------------------------------------------
 * Blocos de construcao das paginas de documentacao: titulo, secao, palco de
 * demo, painel de controles ("knobs"), console de eventos, tabela de API e
 * bloco de codigo com abas.
 *
 * Deliberadamente vanilla e sem build step de template: o site documenta uma
 * biblioteca que se orgulha de nao ter dependencia de runtime, entao a propria
 * documentacao nao arrasta nenhuma. Tudo aqui e `document.createElement`.
 */

/**
 * Mini-helper de criacao de elemento.
 *
 * @param {string} tag tag, opcionalmente com classes: 'div.doc-linha.extra'
 * @param {Object|string|Node|Array=} attrs atributos, ou ja os filhos
 * @param {...(string|Node|null|undefined|Array)} filhos
 * @returns {HTMLElement}
 */
export function h(tag, attrs, ...filhos) {
    const [nome, ...classes] = tag.split('.');
    const el = document.createElement(nome);
    if (classes.length) {
        el.className = classes.join(' ');
    }

    const ehAtributos = attrs && typeof attrs === 'object'
        && !(attrs instanceof Node) && !Array.isArray(attrs);

    if (ehAtributos) {
        Object.entries(attrs).forEach(([chave, valor]) => {
            if (valor == null || valor === false) {
                return;
            }
            if (chave === 'html') {
                el.innerHTML = String(valor);
            } else if (chave === 'texto') {
                el.textContent = String(valor);
            } else if (chave === 'classe') {
                el.className = (el.className ? el.className + ' ' : '') + valor;
            } else if (chave.startsWith('on') && typeof valor === 'function') {
                el.addEventListener(chave.slice(2).toLowerCase(), valor);
            } else if (valor === true) {
                el.setAttribute(chave, '');
            } else {
                el.setAttribute(chave, String(valor));
            }
        });
    } else if (attrs != null) {
        filhos.unshift(attrs);
    }

    anexar(el, filhos);
    return el;
}

function anexar(el, filhos) {
    filhos.flat(4).forEach((filho) => {
        if (filho == null || filho === false) {
            return;
        }
        el.appendChild(filho instanceof Node ? filho : document.createTextNode(String(filho)));
    });
}

/** @param {string} txt @returns {Text} */
export function texto(txt) {
    return document.createTextNode(txt);
}

/**
 * Paragrafo de prosa; aceita HTML simples (`<code>`, `<strong>`, `<a>`).
 * @param {string} html
 */
export function p(html) {
    return h('p.doc-prosa', {html});
}

/**
 * Chamada destacada.
 * @param {string} html
 * @param {{rotulo?: string, tipo?: 'info'|'aviso'}=} opts
 */
export function nota(html, opts) {
    const o = opts || {};
    return h('div.doc-nota' + (o.tipo === 'aviso' ? '.doc-nota--aviso' : ''),
        h('span.doc-nota-rotulo', {texto: (o.rotulo || (o.tipo === 'aviso' ? 'Atenção' : 'Nota')) + ':'}),
        h('span', {html})
    );
}

/**
 * @param {string} titulo
 * @param {...Node} conteudo
 */
export function secao(titulo, ...conteudo) {
    return h('section.doc-secao', h('h2.doc-h2', h('span', {texto: titulo})), ...conteudo);
}

/** @param {string} titulo */
export function sub(titulo) {
    return h('h3.doc-h3', {texto: titulo});
}

/**
 * @param {string} texto
 * @param {'ok'|'pendente'|'info'|'neutro'=} tom
 */
export function badge(texto, tom) {
    return h('span.doc-badge' + (tom ? '.doc-badge--' + tom : ''), {texto});
}

/**
 * Cabecalho da pagina: eyebrow + titulo + lead + faixa de badges.
 *
 * @param {{grupo?: string, titulo: string, lead?: string, badges?: Node[]}} opts
 */
export function cabecalho(opts) {
    return h('header',
        opts.grupo ? h('p.doc-eyebrow', {texto: opts.grupo}) : null,
        h('h1.doc-h1', {texto: opts.titulo}),
        opts.lead ? h('p.doc-lead', {html: opts.lead}) : null,
        opts.badges && opts.badges.length ? h('div.doc-meta', ...opts.badges) : null
    );
}

/* -------------------------------------------------------------------------
 * Demo
 * ---------------------------------------------------------------------- */

/**
 * Palco de demonstracao: barra com titulo e acoes, area de render e, embaixo,
 * controles / console / codigo quando a pagina pedir.
 *
 * @param {Object} opts
 * @param {string=} opts.titulo rotulo da barra (default 'demo')
 * @param {Node|Node[]=} opts.conteudo o que vai no palco
 * @param {Node[]=} opts.acoes botoes/chips na barra
 * @param {Node=} opts.controles painel de knobs (ver `controles()`)
 * @param {Node=} opts.log console de eventos (ver `console()`)
 * @param {Array<{rotulo: string, codigo: string}>|string=} opts.codigo
 * @param {boolean=} opts.xadrez fundo quadriculado (util pra popup/overlay)
 * @returns {HTMLElement}
 */
export function demo(opts) {
    const o = opts || {};
    const palco = h('div.doc-demo-palco' + (o.xadrez ? '.doc-demo-palco--xadrez' : ''));
    if (o.conteudo) {
        anexar(palco, [o.conteudo]);
    }

    const blocoCodigo = o.codigo ? codigo(o.codigo) : null;
    const acoes = (o.acoes || []).slice();

    // Como no Bootstrap: o codigo fica sempre logo abaixo do exemplo. O chip
    // so recolhe, para demos com trecho longo.
    if (blocoCodigo) {
        const alternar = h('button.doc-chip', {
            type: 'button',
            'aria-pressed': 'true',
            texto: '</> código'
        });
        alternar.addEventListener('click', () => {
            const aberto = alternar.getAttribute('aria-pressed') === 'true';
            alternar.setAttribute('aria-pressed', String(!aberto));
            blocoCodigo.hidden = aberto;
        });
        acoes.push(alternar);
    }

    return h('div.doc-demo',
        h('div.doc-demo-barra',
            h('span.doc-demo-titulo', {texto: o.titulo || 'demo'}),
            ...acoes
        ),
        palco,
        o.controles || null,
        o.log || null,
        blocoCodigo
    );
}

/* -------------------------------------------------------------------------
 * Codigo
 * ---------------------------------------------------------------------- */

/**
 * Bloco de codigo. Com mais de uma entrada vira abas (ex.: "vanilla" e
 * "react"). Sem realce de sintaxe de proposito: realce exigiria uma
 * dependencia, e o valor aqui e o trecho ser copiavel e correto.
 *
 * @param {Array<{rotulo: string, codigo: string}>|string} entradas
 */
export function codigo(entradas) {
    const lista = typeof entradas === 'string'
        ? [{rotulo: 'vanilla', codigo: entradas}]
        : entradas;

    const pre = h('pre', h('code', {texto: desindentar(lista[0].codigo)}));
    const wrap = h('div.doc-codigo');

    if (lista.length > 1) {
        const abas = h('div.doc-codigo-abas');
        const botoes = lista.map((entrada, i) => {
            const btn = h('button.doc-codigo-aba', {
                type: 'button',
                role: 'tab',
                'aria-selected': String(i === 0),
                texto: entrada.rotulo
            });
            btn.addEventListener('click', () => {
                botoes.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
                pre.firstChild.textContent = desindentar(entrada.codigo);
            });
            return btn;
        });
        anexar(abas, botoes);
        wrap.appendChild(abas);
    }

    wrap.appendChild(pre);
    botaoCopiar(wrap);
    return wrap;
}

/**
 * Poe o botao "Copiar" num bloco `.doc-codigo` (o do `codigo()` ou o que o
 * markdown gerou como HTML). Idempotente.
 *
 * @param {HTMLElement} wrap
 */
export function botaoCopiar(wrap) {
    if (wrap.querySelector(':scope > .doc-codigo-copiar')) {
        return;
    }
    const copiar = h('button.doc-codigo-copiar', {type: 'button', texto: 'Copiar', 'aria-label': 'Copiar código'});
    copiar.addEventListener('click', () => {
        const pre = wrap.querySelector('pre');
        const feito = (ok) => {
            copiar.textContent = ok ? 'Copiado!' : 'Falhou';
            setTimeout(() => {
                copiar.textContent = 'Copiar';
            }, 1500);
        };
        try {
            navigator.clipboard.writeText(pre ? pre.textContent : '').then(() => feito(true), () => feito(false));
        } catch (e) {
            feito(false);
        }
    });
    wrap.insertBefore(copiar, wrap.firstChild);
}

/** Remove a indentacao comum dos template literals das paginas. */
function desindentar(src) {
    const linhas = String(src).replace(/\t/g, '    ').split('\n');
    while (linhas.length && !linhas[0].trim()) {
        linhas.shift();
    }
    while (linhas.length && !linhas[linhas.length - 1].trim()) {
        linhas.pop();
    }
    const menor = linhas
        .filter((l) => l.trim())
        .reduce((min, l) => Math.min(min, l.match(/^ */)[0].length), Infinity);
    return linhas.map((l) => l.slice(menor === Infinity ? 0 : menor)).join('\n');
}

/* -------------------------------------------------------------------------
 * Console de eventos
 * ---------------------------------------------------------------------- */

/**
 * Console que mostra as callbacks que o componente disparou. E o que torna a
 * pagina util pra entender o componente: o visual mostra o que ele desenha, o
 * console mostra o que ele avisa pra fora.
 *
 * @param {{titulo?: string, vazio?: string}=} opts
 * @returns {{el: HTMLElement, log: (texto: string) => void, limpar: () => void}}
 */
export function consoleEventos(opts) {
    const o = opts || {};
    const linhas = h('ul.doc-log-linhas');
    const vazio = () => h('li.doc-log-vazio', {texto: o.vazio || 'nenhum evento ainda — interaja com a demo acima'});
    linhas.appendChild(vazio());

    const limpar = () => {
        linhas.innerHTML = '';
        linhas.appendChild(vazio());
    };

    const btnLimpar = h('button.doc-log-limpar', {type: 'button', texto: 'limpar'});
    btnLimpar.addEventListener('click', limpar);

    const el = h('div.doc-log',
        h('div.doc-log-barra',
            h('span.doc-log-titulo', {texto: o.titulo || 'eventos'}),
            btnLimpar
        ),
        linhas
    );

    function log(txt) {
        const primeiro = linhas.firstElementChild;
        if (primeiro && primeiro.classList.contains('doc-log-vazio')) {
            primeiro.remove();
        }
        const agora = new Date();
        const hora = [agora.getHours(), agora.getMinutes(), agora.getSeconds()]
            .map((n) => String(n).padStart(2, '0')).join(':');
        linhas.appendChild(h('li',
            h('span.doc-log-hora', {texto: hora}),
            h('span.doc-log-texto', {texto: txt})
        ));
        linhas.scrollTop = linhas.scrollHeight;
    }

    return {el, log, limpar};
}

/* -------------------------------------------------------------------------
 * Controles (knobs)
 * ---------------------------------------------------------------------- */

/**
 * Painel de controles. Cada item descreve um campo; `onChange` recebe o objeto
 * completo com os valores atuais, pra pagina so re-renderizar a demo.
 *
 * @param {Array<{chave: string, rotulo: string, tipo?: 'texto'|'numero'|'bool'|'lista'|'cor'|'faixa',
 *   valor?: any, opcoes?: Array<{valor: string, texto: string}>|string[],
 *   min?: number, max?: number, passo?: number}>} itens
 * @param {(valores: Object) => void} onChange
 * @returns {{el: HTMLElement, valores: Object}}
 */
export function controles(itens, onChange) {
    const valores = {};
    const el = h('div.doc-controles');

    itens.forEach((item) => {
        valores[item.chave] = item.valor;
        const tipo = item.tipo || 'texto';
        let campo;

        if (tipo === 'bool') {
            campo = h('input', {type: 'checkbox', checked: !!item.valor});
            campo.addEventListener('change', () => {
                valores[item.chave] = campo.checked;
                onChange(valores);
            });
            el.appendChild(h('label.doc-controle.doc-controle--bool',
                campo,
                h('span.doc-controle-rotulo', {texto: item.rotulo})
            ));
            return;
        }

        if (tipo === 'lista') {
            campo = h('select.doc-controle-campo');
            (item.opcoes || []).forEach((op) => {
                const valor = typeof op === 'string' ? op : op.valor;
                const label = typeof op === 'string' ? op : op.texto;
                campo.appendChild(h('option', {value: valor, selected: valor === item.valor, texto: label}));
            });
        } else if (tipo === 'cor') {
            campo = h('input.doc-controle-campo', {type: 'color', value: item.valor});
        } else if (tipo === 'faixa') {
            campo = h('input.doc-controle-campo', {
                type: 'range', value: item.valor,
                min: item.min ?? 0, max: item.max ?? 100, step: item.passo ?? 1
            });
        } else if (tipo === 'numero') {
            campo = h('input.doc-controle-campo', {
                type: 'number', value: item.valor,
                min: item.min, max: item.max, step: item.passo
            });
        } else {
            campo = h('input.doc-controle-campo', {type: 'text', value: item.valor ?? ''});
        }

        const evento = (tipo === 'lista' || tipo === 'cor') ? 'input' : 'input';
        campo.addEventListener(evento, () => {
            valores[item.chave] = (tipo === 'numero' || tipo === 'faixa')
                ? Number(campo.value)
                : campo.value;
            onChange(valores);
        });

        el.appendChild(h('label.doc-controle',
            h('span.doc-controle-rotulo', {texto: item.rotulo}),
            campo
        ));
    });

    return {el, valores};
}

/* -------------------------------------------------------------------------
 * Tabela de API
 * ---------------------------------------------------------------------- */

/**
 * Tabela de opcoes / props.
 *
 * @param {Array<{nome: string, tipo: string, padrao?: string, obrigatorio?: boolean, desc: string}>} linhas
 * @param {{colunaNome?: string}=} opts
 */
export function tabelaApi(linhas, opts) {
    const o = opts || {};
    return h('div.doc-tabela-wrap',
        h('table.doc-tabela',
            h('thead', h('tr',
                h('th', {texto: o.colunaNome || 'opção'}),
                h('th', {texto: 'tipo'}),
                h('th', {texto: 'padrão'}),
                h('th', {texto: 'descrição'})
            )),
            h('tbody', ...linhas.map((l) => h('tr',
                h('td.doc-tabela-nome',
                    h('span', {texto: l.nome}),
                    l.obrigatorio ? h('span.doc-tabela-obrig', {texto: '*', title: 'obrigatório'}) : null
                ),
                h('td.doc-tabela-tipo', {texto: l.tipo}),
                h('td.doc-tabela-padrao', {texto: l.padrao ?? '—'}),
                h('td', {html: l.desc})
            )))
        )
    );
}

/**
 * Tabela de metodos: nome/assinatura + o que faz.
 * @param {Array<{nome: string, retorno?: string, desc: string}>} linhas
 */
export function tabelaMetodos(linhas) {
    return h('div.doc-tabela-wrap',
        h('table.doc-tabela',
            h('thead', h('tr',
                h('th', {texto: 'método'}),
                h('th', {texto: 'retorno'}),
                h('th', {texto: 'descrição'})
            )),
            h('tbody', ...linhas.map((l) => h('tr',
                h('td.doc-tabela-nome', {texto: l.nome}),
                h('td.doc-tabela-tipo', {texto: l.retorno || 'void'}),
                h('td', {html: l.desc})
            )))
        )
    );
}

/** Lista `<ul>` com itens em HTML. @param {string[]} itens */
export function lista(itens) {
    return h('ul.doc-lista', ...itens.map((i) => h('li', {html: i})));
}
