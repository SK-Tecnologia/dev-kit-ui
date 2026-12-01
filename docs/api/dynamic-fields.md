# DynamicFields

> Grupos de campos de formulário montados a partir de configuração (texto, lookup com lupa, lista, data/hora, número, textarea, checkbox), com o objeto de dados mutado no lugar a cada alteração.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<DynamicFields/>` · **Global (addon/CDN):** `window.DynamicFields` (também `window.DevKitUI.DynamicFields`)

Exports ESM relacionados: `renderDynamicFields` (= `renderFields`), `renderDynamicField` (= `renderField`), `wireDynamicFields` (= `wire`), `defaultDescriptionField`, `formatDisplayDate`. Essas funções **não** são publicadas em `window` (no script clássico só a classe; `DynamicFields.DEFAULT_TEXTS` também está disponível).

## Quando usar
- Cabeçalho/corpo de formulário de registro cujos campos vêm de configuração (dicionário de dados traduzido pelo host).
- Gerar só o HTML (`renderDynamicFields`) para montar por fora e ligar os eventos depois (`wireDynamicFields`).
- **Não use** para abas/seções a partir de um layout salvo: use [DynamicPanel](dynamic-panel.md) (que usa este componente por dentro).
- **Não use** para filtros de listagem: use [FilterPanel](filter-panel.md).

## Uso rápido
### ESM
```js
import {DynamicFields} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const data = {number: 12, title: 'Troca de rolamento', equipment: 'EQ-7', equipmentDescription: 'Prensa 7'};
const campos = new DynamicFields({
    groups: [{title: 'Identificação', fields: [
        {field: 'number', label: 'Número', type: 'integer', readOnly: true},
        {field: 'title', label: 'Título', required: true},
        {field: 'equipment', label: 'Equipamento', type: 'lookup'},
        {field: 'openedAt', label: 'Abertura', type: 'datetime'}
    ]}],
    data,                                  // MUTADO no lugar a cada change
    lookupFields: ['equipment'],
    onFieldChange: (field, value) => marcarSujo(),
    onLookupOpen: (field) => abrirPesquisa(field)
});
campos.mount(document.getElementById('cabecalho'));

campos.getValues(); // lido do DOM, inclusive o que ainda não deu change
```
### React
```jsx
import {useRef, useState} from 'react';
import {DynamicFields} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const GROUPS = [{title: 'Dados', fields: [{field: 'title', label: 'Título'}]}];

function Cabecalho({registro}) {
    const ref = useRef(null);
    const [sujo, setSujo] = useState(false);
    return <DynamicFields ref={ref} groups={GROUPS} data={registro} onFieldChange={() => setSujo(true)} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    var data = {title: ''};
    var campos = new DynamicFields({
        groups: [{fields: [{field: 'title', label: 'Título'}]}],
        data: data,
        onFieldChange: function (field, value) { console.log(field, value); }
    });
    campos.mount(document.getElementById('cabecalho'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `groups` | `{title?, fields}[]` | — | Grupos de campos. Vazio/ausente mostra o texto `empty`. |
| `data` | `Object` | — | Valores atuais. **Mutado no lugar** a cada `change` (`data[field] = el.value`; no `boolean`, o `trueValue`/`falseValue`). |
| `lookupFields` | `string[]` | — | Campos `lookup` com lupa habilitada. Fora da lista, a lupa aparece desabilitada com o tooltip `searchUnavailable`. |
| `descriptionField` | `Object<string,string> \| (field) => string \| null` | `<field>Description` | Onde fica a descrição de cada lookup (lida de `data`). Mapa sem a chave → sem descrição. |
| `placeholders` | `Object<string, string>` | — | Placeholder por campo (só `text`, `integer`, `decimal`). |
| `idPrefix` | `string` | `'dk-field-'` | Prefixo do `id` dos inputs de data/hora (`<idPrefix><field>`). |
| `emptyText` | `string` | — | Atalho para `texts.empty`. |
| `texts` | `DynamicFieldsTexts` | `DynamicFields.DEFAULT_TEXTS` | Textos (mesclados). |
| `booleanValues` | `{trueValue?, falseValue?}` | `{trueValue: true, falseValue: false}` | Padrão dos campos `boolean` que não declaram os próprios. Ex.: `{trueValue: 'S', falseValue: 'N'}` para o S/N do dicionário. |
| `onFieldChange` | `(field, value) => void` | — | Ver Eventos. |
| `lookupSearch` | `{[field]: fn} \| (field) => fn \| null` | — | Busca do **autocomplete** de cada lookup: `fn(term, {limit, isCurrent})` devolve `Item[]`, `{items}` ou Promise (mesmo contrato da lupa). Campo em `lookupFields`, não `readOnly`, com busca aqui ganha descrição editável com sugestões ([LookupSuggest](lookup-suggest.md)), botão limpar e resolução do código digitado. |
| `autocomplete` | `boolean` | `true` | `false` desliga o autocomplete de todos os campos. Por campo: `field.autocomplete: false`. |
| `resolveCode` | `boolean` | `true` | Com autocomplete, código digitado (no `change`) busca a descrição; sem registro único, limpa o campo e chama `onLookupOpen(field, {term})`. `false` grava o código digitado como texto, sem buscar. |
| `suggestOptions` | `Object` | — | Repasse ao LookupSuggest (`minChars`, `debounceMs`, `limit`, `emptyText`...). |
| `onLookupError` | `(message) => void` | — | Falha da busca ao resolver um código digitado. |
| `onLookupOpen` | `(field, extra) => void` | — | Ver Eventos. |

`DynamicField`:

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `field` | `string` | — | Chave em `data`. |
| `label` | `string` | o próprio `field` | Rótulo. |
| `type` | `'text' \| 'lookup' \| 'list' \| 'date' \| 'datetime' \| 'time' \| 'integer' \| 'decimal' \| 'textarea' \| 'boolean'` | `'text'` | Comparado em minúsculas; tipo desconhecido vira `text`. Tipos do ERP (`PESQUISA`, `LISTA`, `INTEIRO`...) **não** são reconhecidos — traduza no host. |
| `required` | `boolean` | `false` | Só marca o rótulo com `*`; **não valida**. |
| `readOnly` | `boolean` | `false` | Input `readonly` (data/lista ficam `disabled`; lupa desabilitada). |
| `options` | `{value, label?}[]` | `[]` | Para `list`; a primeira opção é sempre `selectPlaceholder` (`value=""`). A seleção compara `value` e `data[field]` **como texto** (`1` e `'1'` casam). `label` ausente (`null`/`undefined`) mostra o `value`; `0` e `''` são rótulos válidos. |
| `trueValue` | `*` | `booleanValues.trueValue` ou `true` | `boolean`: valor gravado com o checkbox marcado. Marcado na tela quando `String(data[field]) === String(trueValue)`. |
| `falseValue` | `*` | `booleanValues.falseValue` ou `false` | `boolean`: valor gravado desmarcado. |

**Tipo `boolean`**: um `<input type="checkbox" class="dk-checkbox">` (o mesmo checkbox da seleção da grade, com `aria-label` = rótulo) dentro de `.dk-dynamic-fields-checkbox`. Grava `trueValue`/`falseValue` **preservando o tipo** (`true` continua booleano, `'S'` continua texto) — em `data`, no `onFieldChange` e em `getValues()`. `readOnly` vira `disabled` (checkbox ignora `readonly`).

```js
{field: 'ATIVO', label: 'Ativo', type: 'boolean', trueValue: 'S', falseValue: 'N'}
// ou, para todos: new DynamicFields({..., booleanValues: {trueValue: 'S', falseValue: 'N'}})
```

`DynamicFieldsTexts` (padrões): `empty` 'Nenhum campo configurado nesta aba.', `search` 'Pesquisar', `searchUnavailable` 'Pesquisa por código não disponível neste campo', `codePlaceholder` 'Cód.', `descriptionPlaceholder` '(sem descrição)', `typeToSearch` 'Digite para pesquisar...' (descrição com autocomplete), `clear` 'Limpar' (botão do lookup), `selectPlaceholder` 'Selecione...', `openCalendar` 'Abrir calendário', `datePlaceholder` 'dd/mm/aaaa', `datetimePlaceholder` 'dd/mm/aaaa hh:mm', `timePlaceholder` 'hh:mm'.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `mount(el)` | `void` | Desenha (innerHTML), aplica [CustomSelect](custom-select.md) nas listas e [DatePicker](date-picker.md) nos campos de data/hora editáveis. |
| `getValues()` | `Object<string, *>` | Valores lidos do DOM agora (todo `[data-field]`, inclusive a descrição dos lookups). Texto, salvo `boolean` (o `trueValue`/`falseValue`). |
| `destroy()` | `void` | Solta listeners e o date picker. Não limpa o DOM. |

### Funções exportadas
| Função | Retorno | Descrição |
| --- | --- | --- |
| `renderDynamicFields(groups, data?, opts?)` | `string` | HTML de todos os grupos (mesmas opções da classe). |
| `renderDynamicField(field, data, opts?)` | `string` | HTML de um campo. |
| `wireDynamicFields(container, data, {onFieldChange?, onLookupOpen?})` | `DynamicFields` | Liga a delegação de `change`/`click` num container cujo HTML você já montou e aplica CustomSelect e DatePicker (mesma sequência do `mount()`). Devolve a instância (use `destroy()` dela). |
| `defaultDescriptionField(field)` | `string \| null` | `'<field>Description'`; `null` para field vazio. |
| `formatDisplayDate(value, withTime?)` | `string` | `dd/mm/aaaa` (`+ hh:mm`) com parse **explícito** (nunca `new Date(string)`): `dd/mm/aaaa[ hh:mm[:ss]]` passa direto; ISO `aaaa-mm-dd[Thh:mm[:ss]]` é lido como horário **local** (com `Z`/`±hh:mm` é convertido para o local); formato Gson `"Nov 12, 2026 8:08:42 AM"`; `Date` e timestamp numérico. Data inexistente ou formato desconhecido volta como veio; `null`/`''` → `''`. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onFieldChange` | `field: string, value: string` (no `boolean`, o `trueValue`/`falseValue`) | No `change` de um campo editável (blur de texto, escolha de lista, commit do calendário). `data[field]` já foi atualizado. Campos `readonly`/`disabled` não disparam. |
| `onLookupOpen` | `field: string, extra: {term?: string}` | Clique na lupa habilitada (`extra` = `{}`) ou, com autocomplete, código digitado sem registro único (`extra.term` = o código, para abrir a pesquisa já filtrada). O componente não abre modal: o host abre a pesquisa, grava código e descrição em `data` e remonta. |
| `onFieldChange` (autocomplete) | `field, code` | Escolha numa sugestão, código resolvido, botão limpar ou descrição apagada: `data[field]` e a descrição já foram gravados. |

## React
- Props = opções; `onFieldChange`/`onLookupOpen` estáveis.
- **Trocar a referência** de `data` ou `groups` (ou qualquer outra prop de dados) redesenha; **mutar** o mesmo objeto não.
- `ref` expõe `{instance, getValues()}`. `className`/`style` no container.

## CSS
- **Formulário alinhado** (desde 0.2.0): a classe `.dk-dynamic-fields--aligned` num ancestral põe um campo por linha, com o rótulo numa coluna à esquerda (`--dk-label-col`, padrão 200px) alinhado à direita. Abaixo de 640px empilha.
- `.dk-dynamic-fields-group`, `-group-title`, `-group-fields`, `.dk-dynamic-fields-field` (com `data-field-name`), `.dk-dynamic-fields-required`, `.dk-dynamic-fields-textarea`, `.dk-dynamic-fields-checkbox` (wrapper do `boolean`), `.dk-dynamic-fields-readonly` (wrapper de data/checkbox só leitura), lookup `.dk-dynamic-fields-lookup` (+ `--readonly`), `-lookup-code`, `-lookup-btn`, `-lookup-description`, vazio `.dk-dynamic-fields-empty`.
- Variáveis (em `tokens.css`): `--dk-campo-w` (largura do campo, padrão 360px, herda `--mms-campo-w`) e `--dk-lookup-cod-w` (largura do código do lookup, padrão 110px, herda `--mms-lookup-cod-w`).
- Tokens: `--dk-brand`/`--dk-brand-light`, `--dk-danger` (asterisco), `--dk-bg` (somente leitura), `--dk-border-soft`, `--dk-text-muted`/`--dk-text-faint`, `--dk-font-display`.

## Acessibilidade e teclado
- `<label class="dk-form-label">` não é associado ao input por `for`/`id`.
- A lupa tem `aria-label`; tooltip por `data-dk-tooltip` ([Tooltip](tooltip.md)).
- Datas: teclado do [DatePicker](date-picker.md) (`h` = agora, `Escape`).

## Armadilhas
- Com autocomplete, a descrição digitada **não** é valor: `change` nela é ignorado, `getValues()` devolve a descrição gravada e sair do campo com texto solto restaura a gravada (apagar tudo e sair limpa código e descrição).
- O autocomplete só funciona com `mount()`; `wireDynamicFields()` não liga sugestões.
- `data` é mutado e **todo valor gravado é string** (`integer`, `decimal`, `list` inclusive) — exceto `boolean`, que grava o `trueValue`/`falseValue` como declarado.
- `list` compara opção e valor como texto, então `value` numérico na opção continua selecionado depois que `data[field]` vira string.
- Datas: depois de um `change`, `data[field]` guarda o texto `dd/mm/aaaa` (ou `dd/mm/aaaa hh:mm`); um novo `mount()` o exibe igual. Formatos fora da lista de `formatDisplayDate` (ex.: `mm/dd/aaaa` americano) aparecem crus, sem conversão.
- `mount()` repetido religa o calendário nos inputs recriados (o DatePicker é idempotente por elemento).
- Ids de data são `<idPrefix><field>`: duas instâncias na mesma página com campos de mesmo nome geram ids duplicados; use `idPrefix` diferente.
- `getValues()` só enxerga o que está no DOM; sem `mount()` devolve `{}`.
