# FieldLayoutEditor

> Editor de layout de campos em tela cheia: abas, campos visíveis (chips arrastáveis) e ocultos ("Campos disponíveis"), propriedades do campo e criação/renomeação/exclusão de abas; devolve o layout no formato que o DynamicPanel consome.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `useFieldLayoutEditor()` · **Global (addon/CDN):** `window.FieldLayoutEditor` (também `window.DevKitUI.FieldLayoutEditor`)

Export ESM relacionado: `FIELD_LAYOUT_PROPERTIES` (`['label', 'group', 'tab', 'required', 'readOnly', 'defaultValue']`, propriedades nativas na ordem padrão do painel). **Não** é publicado em `window`.

## Quando usar
- Deixar o usuário configurar quais campos aparecem numa tela, em que aba, em que ordem, com que agrupamento e flags (obrigatório, protegido, valor padrão).
- `fieldScope: 'shared'`: um registro com várias abas que dividem o mesmo conjunto de campos (campo pode mudar de aba).
- `fieldScope: 'perTab'`: cada aba tem os próprios campos (ex.: cada aba lê de uma origem diferente).
- `fieldScope: 'mixed'`: os dois juntos num editor só. Abas com `sharedFields: true` (ex.: seções do formulário) trocam campos entre si como em `shared`; as demais (ex.: abas de vínculo) têm os próprios campos, como em `perTab`. É o que o [CrudScreen](crud-screen.md) abre quando o cadastro tem formulário e abas configuráveis.
- **Não use** para exibir o formulário: o layout salvo é desenhado pelo [DynamicPanel](dynamic-panel.md).
- **Não use** para colunas de grade: use o GridColumnConfig.

## Uso rápido
### ESM
```js
import {FieldLayoutEditor} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const editor = new FieldLayoutEditor();
editor.open({
    subtitle: 'Cadastro de equipamento',
    fieldScope: 'shared',
    load: (done) => api.lerLayout().then((tabs) => done(tabs), () => done(null, 'Falha ao carregar')),
    save: (layout, ok, fail) => api.salvarLayout(layout).then(ok, () => fail('Falha ao salvar')),
    onClose: () => painel.reload()
});
```
### React
```jsx
import {useFieldLayoutEditor} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function BotaoConfigurar({lerLayout, salvarLayout}) {
    const editor = useFieldLayoutEditor();
    return (
        <button onClick={() => editor.open({
            fieldScope: 'perTab',
            tabIcons: ['file-text', 'settings'],
            load: (done) => lerLayout().then(done),
            save: (layout, ok, fail) => salvarLayout(layout).then(ok, () => fail())
        })}>Configurar tela</button>
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    var editor = new FieldLayoutEditor();
    editor.open({
        load: function (done) {
            done([{id: 'main', title: 'Principal', removable: false, fields: [
                {field: 'title', label: 'Título', order: 1},
                {field: 'notes', label: 'Observações', visible: false}
            ]}]);
        },
        save: function (layout, ok, fail) { console.log(layout); ok(); }
    });
</script>
```

## Opções
`new FieldLayoutEditor()` não recebe opções; elas vão em cada `open(options)`.

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `fieldScope` | `'shared' \| 'perTab' \| 'mixed'` | `'shared'` | Ver "Quando usar". |
| `title` | `string` | `texts.title` ('Configuração da Tela') | Título do cabeçalho. |
| `subtitle` | `string` | — | Subtítulo. |
| `load` | `(done) => void \| Promise<tabs>` | — | **Obrigatório.** Responda por `done(tabs)` (array ou `{tabs}`) / `done(null, mensagemDeErro)` **ou** devolvendo uma Promise (resolve com as abas; rejeita = erro, com a `message` do erro ou `texts.loadFailed`). Promise que resolve `undefined` é tratada como "vou responder por `done`". Só a primeira resposta vale. Sem `load`, o editor mostra `texts.noLoad`. |
| `save` | `(layout, ok, fail) => void \| Promise` | — | Recebe `getLayout()`. `ok()` (ou Promise resolvida) fecha o editor; `fail(msg?)` (ou Promise rejeitada, com a `message` do erro) mostra o erro e mantém aberto. Só a primeira resposta vale. |
| `properties` | `Array<string \| PropertyDef>` | `FIELD_LAYOUT_PROPERTIES` | Propriedades exibidas no painel do campo, nesta ordem. Nativas: `label`, `group`, `tab` (só `shared`), `required`, `readOnly`, `defaultValue`. Qualquer outra chave vira propriedade customizada. |
| `tabProperties` | `Array<'visible' \| 'icon' \| PropertyDef>` | `['visible', 'icon']` em `perTab`/`mixed`; `[]` em `shared` | Barra de propriedades da aba ativa. `'icon'` só aparece com `tabIcons`. Objetos `PropertyDef` viram controles editáveis gravados **na aba** (`tab[key]`), ex.: `{key: 'readOnly', label: 'Somente leitura', type: 'checkbox'}`, `{key: 'origin', label: 'Origem', type: 'select', options: [...]}`. |
| `tabIcons` | `string[]` | `[]` | Nomes do registry (`iconSvg`) oferecidos na galeria; nomes inexistentes são ignorados. |
| `allowAddTab` | `boolean` | `true` | Botão "+". Mesmo `true`, em `perTab` sem `onCreateTab` o "+" não aparece. |
| `allowRemoveTab` | `boolean` | `true` | Botão excluir aba. |
| `allowRenameTab` | `boolean` | `true` | Renomear por duplo clique na aba. |
| `allowReorderTabs` | `boolean` | `true` | Setas mover aba e arrastar abas. |
| `onCreateTab` | `(data, ok, fail) => void` | — | Com ele, o "+" abre o assistente e o **host** cria a aba. `data = {title, icon, source, keyField}`. `ok(tab)` insere a aba devolvida; `ok()` sem aba recarrega tudo por `load` (descarta edições não salvas). Sem ele, em `shared` o "+" cria uma aba vazia localmente. |
| `searchSources` | `(term, done) => void \| Promise<Source[]>` | — | Passo "Origem dos dados" do assistente (só com `onCreateTab`). Responda por `done(items)` **ou** Promise. |
| `listSourceFields` | `(source, done) => void \| Promise<{field, label?}[]>` | — | Passo "Campo de ligação" do assistente. |
| `defaultKeyField` | `string` | — | Campo pré-selecionado no passo de ligação (senão o primeiro). |
| `allowCreateWithoutSource` | `boolean` | `false` | Link "Criar aba sem origem" no passo de origem. |
| `onError` | `(message) => void` | — | Ver Eventos. |
| `onClose` | `() => void` | — | Ver Eventos. |
| `texts` | `Object<string, string>` | ver código (`DEFAULT_TEXTS`, ~60 chaves) | Sobrescreve textos exibidos (ex.: `save`, `cancel`, `availableTitle`, `emptyCanvas`, `minOneTab`, `tabLocked` com `{title}`, `saveFailed`, `createFailed`, `loadFailed`; confirmação de exclusão: `removeTabConfirm` com `{title}`, `removeTabConfirmShared`, `removeTabConfirmPerTab`, `removeTabConfirmOk`). |

`FieldLayoutTab` (entrada de `load`, saída de `save`/`getLayout`):

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | gerado (`new-tab-N`) | Convertido para texto. |
| `title` | `string` | o `id` | |
| `fields` | `FieldLayoutField[]` | `[]` | |
| `visible` | `boolean` | `true` | Aba exibida na tela final. |
| `removable` | `boolean` | `true` | `false` = só renomear, nunca excluir. |
| `hasFields` | `boolean` | `true` | `false` = aba sem editor de campos (não recebe campos). |
| `sharedFields` | `boolean` | — | Só em `mixed`: `true` = a aba divide os campos com as outras `sharedFields` (mover entre elas, propriedade `tab`, "Campos disponíveis" juntos). A última delas não pode ser excluída. |
| `icon` | `string` | — | Nome do registry. |
| `isNew` | `boolean` | — | Só na saída: aba criada localmente nesta sessão. |
| `order` | `number` | — | Só na saída: posição da aba (base 1). |

Outros campos da aba (ex.: dados da origem) são preservados.

`FieldLayoutField`:

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `field` | `string` | — | Identidade (única no layout em `shared`, única na aba em `perTab`). |
| `label` | `string` | `''` | Chip mostra `label` ou, vazio, `field`. |
| `order` | `number` | `0` | Base 1, só entre os visíveis da aba; renumerado na carga. |
| `visible` | `boolean` | `true` | Oculto vai para "Campos disponíveis". |
| `group` | `string \| null` | `null` | Agrupamento (seção). |
| `required` | `boolean` | `false` | |
| `readOnly` | `boolean` | `false` | |
| `defaultValue` | `string \| null` | `null` | `null` = sem valor padrão. Sai como string; `''` sai como `null`. |

Outras chaves do campo (inclusive propriedades customizadas) são preservadas.

`PropertyDef` (propriedade customizada, do campo ou da aba): `key` (chave gravada no campo/aba), `label?` (padrão: a `key`), `type?` (`'text'` padrão, `'number'`, `'textarea'`, `'checkbox'`, `'select'`), `options?` (`{value, label?}[]` para `select`), `placeholder?` (`text`/`number`/`textarea`). Valor gravado: `text`/`textarea`/`select` → string; `number` → `Number` (vazio → `null`); `checkbox` → boolean.

**Chaves do host passam intactas.** Qualquer chave que o editor não conhece — no campo (`_source`, `defaultValueType`, `protected`...) ou na aba (`source`, `readOnlyOrigin`...) — volta igual no `save`/`getLayout()`, inclusive depois de editar, reordenar ou mover o campo de aba. O editor só normaliza as chaves nativas (`field`, `label`, `order`, `visible`, `group`, `required`, `readOnly`, `defaultValue`; na aba `id`, `title`, `visible`, `removable`, `hasFields`). Para propriedades nativas, `label` e (em `group`) `placeholder` sobrescrevem o texto.

`Source` (de `searchSources`): `id` (convertido para texto), `label?`, `description?`.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `open(options)` | `void` | Monta o overlay em `document.body` e chama `load`. Abrir de novo descarta o anterior **sem** chamar `onClose`. |
| `close()` | `void` | Remove o overlay e chama `onClose` (se estava aberto). Descarta edições não salvas. |
| `isOpen()` | `boolean` | |
| `getLayout()` | `{tabs}` | Retrato do layout como seria salvo agora (mesmo formato de `save`): abas com `order`, campos visíveis ordenados primeiro e depois os ocultos. |
| `destroy()` | `void` | `close()` + zera estado e opções. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `load` | `done(tabs, erro?)` (ou Promise) | Ao abrir e quando `onCreateTab` responde `ok()` sem aba. |
| `save` | `layout, ok, fail` | Clique em "Salvar" (desabilitado durante carga, erro de carga ou salvamento em curso). |
| `onCreateTab` | `data, ok, fail` | Fim do assistente de nova aba. |
| `searchSources` | `term, done` | Ao entrar no passo de origem (`''`) e a cada tecla na busca. Só a resposta mais recente vale. |
| `listSourceFields` | `source, done` | "Avançar" no passo de origem. |
| `onError` | `message: string` | Falha de `save` (`fail` ou Promise rejeitada) ou de `onCreateTab` (`fail`). Não dispara em erro de `load`. |
| `onClose` | — | Cancelar, voltar, `close()`, `destroy()` e depois de `save` → `ok()`. |

## React
`useFieldLayoutEditor()` devolve `{open(opts), close(), isOpen(), getLayout(), instance()}` estável. A instância é criada no primeiro uso e destruída no unmount do componente (o que fecha o editor e chama `onClose`).

## CSS
- Overlay `.dk-field-layout-editor` (`role="dialog"`, `data-scope="shared|perTab|mixed"`, `z-index: var(--dk-z-modal)`), `.dk-field-layout-editor-page`, `-header`, `-titles`, `-subtitle`, `-btn` (+ `--primary`, `--danger`), `-icon-btn`.
- Lateral `.dk-field-layout-editor-sidebar`, `-search`, `-sidebar-list`; abas `-tabs`, `-tab` (+ `--active`, `--locked`, `--hidden`), `-tab-suffix`, `-tab-bar`, `-icon-gallery`, `-icon-option` (+ `--selected`).
- Canvas `-canvas`, `-groups`, `-group-title`, chips `-chip-wrap` (+ `--selected`), `-chip` (+ `--normal`, `--required`, `--readonly`, `--picked`), `-chip-actions`; painel `-panel`, `-prop` (+ `--check`); diálogo `-dialog-backdrop`, `-dialog`, `-dialog-message`, `-dialog-detail`, `-source` (+ `--selected`); arrasto `-dragging`, `-drop-before`/`-drop-after`/`-drop-over`; erro `-error`.
- Variáveis próprias (cor dos chips): `--dk-field-layout-editor-chip` (padrão `--dk-brand-gray`), `--dk-field-layout-editor-chip-required` (`--dk-danger-hover`), `--dk-field-layout-editor-chip-readonly` (`--dk-warning`), `--dk-field-layout-editor-chip-text` (`--dk-surface`).

## Acessibilidade e teclado
- Overlay `role="dialog"` + `aria-modal="true"`, mas sem trap de foco e **sem `Escape` para fechar o editor**.
- Nos diálogos internos (nova aba, renomear, confirmar exclusão): `Escape` fecha **só o diálogo** (e não propaga); `Enter` (fora de botões) avança; clique no fundo fecha. Sem diálogo aberto, `Escape` não faz nada.
- Abas `role="tab"` com `aria-selected`, sem navegação por setas. Reordenar campos sem mouse: botões "Mover para antes/depois" e "Ocultar" em cada chip; abas: setas mover esquerda/direita.
- Duplo clique numa aba renomeia; duplo clique num campo disponível o envia para a aba ativa.

## Armadilhas
- `load`/`save` aceitam callback **ou** Promise, mas uma `load` async que não devolve as abas (resolve `undefined`) e nunca chama `done` deixa o editor carregando.
- Excluir aba pede confirmação num diálogo interno (textos `removeTabConfirm*`); só exclui no botão de confirmar. Em `shared` os campos dela voltam ocultos para a primeira aba restante com campos; em `perTab` somem junto. Aba `removable: false` ou a última aba mostram mensagem de erro direto, sem perguntar.
- Em `perTab` não existe mover campo entre abas (arrastar para outra aba é recusado; a propriedade `tab` não aparece). Em `mixed` o mesmo vale entre uma aba `sharedFields` e uma que não é.
- A propriedade `tab` só aparece com 2+ abas com `hasFields`.
- Texto das propriedades é gravado a cada tecla no objeto do campo; os chips só atualizam no `change` (blur).
- "Valor fixo" com o campo vazio sai como `defaultValue: null`.
- Select de propriedade customizada sem valor correspondente mostra a primeira opção, mas o campo só recebe valor quando o usuário muda o select.
- `ok()` sem aba no `onCreateTab` recarrega por `load` e descarta o que não foi salvo.
- O editor trabalha em cópias rasas das abas/campos de `load`; o objeto original não é alterado.
