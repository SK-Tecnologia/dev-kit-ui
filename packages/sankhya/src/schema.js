/**
 * schema.js
 * ----------------------------------------------------------------------------
 * Respostas do motor de telas do Sankhya -> contratos dos componentes novos
 * do core:
 *
 *   - schemaFromRenderizarTela: `renderizarTela` (RenderizarTelaResponse) ->
 *     esquema `{fields, tabs}` do `loadSchema` do CrudScreen
 *     (mergeSchemaLayout junta com o layout salvo);
 *   - schemaFromConfiguracao: abas da configuracao de tela
 *     (CampoConfiguracaoResponse) -> o mesmo esquema (catalogo do editor);
 *   - linkedTabsFromConfiguracao: AbaVinculoConfiguracaoResponse[] -> abas do
 *     LinkedTabs (`linkedTabs.loadTabs` do CrudScreen).
 *
 *   new CrudScreen({
 *       loadSchema: () => api.call('renderizarTela', {request: {codigo: 'MINHA_TELA'}})
 *           .then((r) => schemaFromRenderizarTela(r)),
 *       linkedTabs: {
 *           loadTabs: ({record}) => api.call('obterConfiguracaoAbasVinculo', {...})
 *               .then((abas) => linkedTabsFromConfiguracao(abas, {handlers: (aba) => ({load, save, remove})}))
 *       }
 *   });
 */
import {sortedByOrdem} from './internal.js';
import {toDynamicField, descriptionFieldFor} from './fields.js';
import {mapIonIcon} from './icons.js';
import {isFixedTab} from './layout.js';

/**
 * @typedef {Object} SchemaOptions
 * @property {string[]=} forceDatetime campos DATA que carregam hora
 * @property {string[]=} booleanFields campos S/N que viram checkbox
 * @property {(field: string) => (string|null)=} descriptionField onde mora a
 *   descricao de um campo lookup (padrao: descriptionFieldFor, CODxxx -> DESCRxxx;
 *   null = usa o padrao do core, `<campo>Description`)
 * @property {boolean=} keepSource false descarta `_source` (padrao: mantem)
 */

function abasDe(respOuAbas) {
    if (Array.isArray(respOuAbas)) {
        return respOuAbas;
    }
    return (respOuAbas && respOuAbas.abas) || [];
}

/** Campo cru -> SchemaField do core (sem `tab`). */
function campoEsquema(c, opts) {
    const o = opts || {};
    const f = toDynamicField(c, o);
    if (f.type === 'lookup') {
        // o servidor pode dizer onde vem a descricao (ex.: CamposDinamicosService.campoDescricao)
        const desc = c.campoDescricao || (typeof o.descriptionField === 'function' ? o.descriptionField : descriptionFieldFor)(f.field);
        if (desc) {
            f.descriptionField = desc;
        }
    }
    if (f.order == null) {
        delete f.order;
    }
    if (o.keepSource === false) {
        delete f._source;
    }
    return f;
}

function abaEsquema(a, i, opts) {
    const tab = {id: String(a.codigo), title: a.titulo, order: a.ordem != null ? a.ordem : i + 1};
    if (a.icone) {
        tab.icon = mapIonIcon(a.icone);
    }
    if (a.ativo === false) {
        tab.visible = false;
    }
    if (a.tipoExibicao != null) {
        tab.display = a.tipoExibicao;
    }
    tab.removable = !isFixedTab(a);
    if (!opts || opts.keepSource !== false) {
        tab._source = a;
    }
    return tab;
}

function esquemaDeAbas(abas, opts) {
    const fields = [];
    const tabs = abas.map((a, i) => {
        const tab = abaEsquema(a, i, opts);
        sortedByOrdem(a.campos).forEach((c) => {
            const f = campoEsquema(c, opts);
            if (f.field == null || f.field === '') {
                return;
            }
            f.tab = tab.id;
            fields.push(f);
        });
        return tab;
    });
    return {fields, tabs};
}

/**
 * RenderizarTelaResponse `{codigo, abas:[{codigo, titulo, tipoExibicao, icone?,
 * campos:[{nomeCampo, label, tipo, obrigatorio, somenteLeitura, opcoesCombo,
 * grupo, ordem, valorPadrao, tipoValorPadrao, pesquisa}]}]}` (ou o array de
 * abas) -> esquema do core `{fields, tabs}`.
 *
 * Cada campo vira `{field, label, type, required, readOnly, options?, group,
 * order, visible, tab, defaultValue?, descriptionField?, trueValue/falseValue?}`;
 * cada aba `{id, title, icon?, order, display?, removable, visible?}`.
 *
 * @param {Object|Object[]} resp
 * @param {SchemaOptions=} opts
 * @returns {{fields: Object[], tabs: Object[]}}
 */
export function schemaFromRenderizarTela(resp, opts) {
    return esquemaDeAbas(abasDe(resp), opts);
}

/**
 * Abas da configuracao de tela (`[{codigo, titulo, ordem, ativo?, icone?,
 * campos: CampoConfiguracaoResponse[]}]`, campos `{nomeCampo, label, ordem,
 * visivel, grupo, obrigatorio, protegido, tipoValorPadrao, valorPadrao}`) ->
 * esquema do core. `protegido` vira `readOnly`, `visivel` vira `visible`.
 * Sem `tipo` na origem, o campo sai 'text' (passe `booleanFields`/
 * `forceDatetime` ou complete com o esquema de renderizarTela).
 *
 * @param {Object[]|{abas: Object[]}} abas
 * @param {SchemaOptions=} opts
 * @returns {{fields: Object[], tabs: Object[]}}
 */
export function schemaFromConfiguracao(abas, opts) {
    return esquemaDeAbas(abasDe(abas), opts);
}

/**
 * AbaVinculoConfiguracaoResponse[] (`{codigo, titulo, ordem, tabela,
 * somenteLeitura, origem: 'FIXA'|'GENERICA', icone, ativo, temCampos,
 * campos:[{codCampo, label, ordem, visivel, grupo, obrigatorio, protegido,
 * tipo, pesquisa, opcoesCombo}]}`) -> abas do LinkedTabs/CrudScreen:
 * `{id, title, icon, visible, order, readOnly, removable, fields, _source}`.
 *
 * Aba com `temCampos: false` sai sem `fields` (o host da `render`). Para
 * ligar a rede, `opts.handlers(aba)` devolve o que entra na aba
 * (`load`, `save`, `remove`, `newRow`, `render`...).
 *
 * @param {Object[]|{abas: Object[]}} abas
 * @param {SchemaOptions & {handlers?: (aba: Object) => Object}=} opts
 * @returns {Object[]}
 */
export function linkedTabsFromConfiguracao(abas, opts) {
    const o = opts || {};
    return abasDe(abas).map((a, i) => {
        const tab = {
            id: String(a.codigo),
            title: a.titulo,
            visible: a.ativo !== false,
            order: a.ordem != null ? a.ordem : i + 1,
            readOnly: !!a.somenteLeitura,
            removable: !isFixedTab(a)
        };
        if (a.icone) {
            tab.icon = mapIonIcon(a.icone);
        }
        if (a.temCampos !== false) {
            tab.fields = sortedByOrdem(a.campos).map((c) => campoEsquema(c, o))
                .filter((f) => f.field != null && f.field !== '');
        }
        if (o.keepSource !== false) {
            tab._source = a;
        }
        if (typeof o.handlers === 'function') {
            Object.assign(tab, o.handlers(a) || {});
        }
        return tab;
    });
}
