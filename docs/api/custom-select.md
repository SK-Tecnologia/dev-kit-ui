# CustomSelect

> Troca visualmente um `<select class="dk-form-input">` existente por um dropdown estilizado; o `<select>` original continua no DOM como fonte da verdade.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<Select/>` · **Global (addon/CDN):** `window.CustomSelect` (também `window.DevKitUI.CustomSelect`)

Exports ESM: `CustomSelect` (função) e `closeAllSelects` (= `CustomSelect.closeAll`). A função solta `closeAllSelects` **não** é publicada em `window`; no script clássico use `CustomSelect.closeAll()`.

## Quando usar
- Estilizar `<select>` de formulário mantendo `ng-model`, `FormData` e handlers de `change` funcionando (o componente grava no `<select>` e dispara `change`).
- Telas que já têm o markup pronto (inclusive o legado `select.form-input`).
- **Não use** para seleção múltipla: use [MultiSelect](multi-select.md).
- **Não use** para listas grandes com busca no servidor: use o SearchModal (lookup).

## Uso rápido
### ESM
```js
import {CustomSelect, closeAllSelects} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

// <div id="form"><select class="dk-form-input" name="situacao">...</select></div>
const form = document.getElementById('form');
CustomSelect(form);                                   // aplica a todo select elegível dentro de #form
form.querySelector('select').addEventListener('change', (e) => console.log(e.target.value));

// Mudou as <option> ou o valor via JS? Chame de novo (é idempotente).
CustomSelect(form, {disabledTitle: 'Campo protegido'});
closeAllSelects(); // fecha qualquer dropdown aberto
```
### React
```jsx
import {useState} from 'react';
import {Select} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Situacao() {
    const [sit, setSit] = useState('A');
    return (
        <Select value={sit} onChange={setSit} aria-label="Situação"
                options={[{value: 'A', label: 'Ativo'}, {value: 'I', label: 'Inativo'}]} />
    );
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    CustomSelect(document.getElementById('form'));
    CustomSelect.closeAll();
</script>
```

## Opções
Assinatura: `CustomSelect(container?, options?)`.

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `container` | `ParentNode` | `document` | Escopo da varredura. Todo `select.dk-form-input` e `select.form-input` dentro dele é customizado. |
| `options.disabledTitle` | `string` | `'Campo protegido'` | `title` (tooltip nativo) do gatilho quando o `<select>` está `disabled`. |

O que vem do próprio `<select>`: as `<option>` (texto exibido = `option.text`), o selecionado (`selectedIndex`) e `disabled`.

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `CustomSelect(container?, options?)` | `void` | Aplica (ou reaplica) o dropdown. Remove o wrapper anterior e dropdowns órfãos antes de remontar. |
| `CustomSelect.closeAll()` / `closeAllSelects()` | `void` | Fecha todo dropdown aberto, devolve cada lista ao seu wrapper e volta `aria-expanded="false"` em todo gatilho (vale também para o fechamento por clique fora/scroll/resize). No script clássico: `DevKitUI.select.closeAllSelects()`. |

Não há instância nem `destroy()`.

## Eventos (callbacks)
Não há callbacks. Ao escolher uma opção (clique ou teclado), o componente grava `select.value` e dispara `change` (com `bubbles: true`) no `<select>` original — escute ali.

| Evento DOM | Alvo | Quando dispara |
| --- | --- | --- |
| `change` | `<select>` original | A cada escolha do usuário (inclusive setas com a lista fechada). |

## React
`<Select/>` é um componente **controlado** que cria o `<select>` e as `<option>` dentro de um `<div>` e chama `CustomSelect` nele.

| Prop | Tipo | Descrição |
| --- | --- | --- |
| `value` | `string \| number` | Valor atual (comparado como texto). Sem opção correspondente, o select fica vazio. |
| `onChange` | `(value: string) => void` | Recebe sempre **string**. |
| `options` | `{value, label}[]` | `label` ausente usa o `value`. `undefined` vira lista vazia. |
| `disabled` | `boolean` | |
| `id` | `string` | Vai para o `<select>` nativo. Trocar o `id` recria o select. |
| `aria-label` | `string` | Vai para o `<select>` nativo. |
| `className` | `string` | Vai para o `<div>` container. |

- Sem `ref` (não usa `forwardRef`).
- Controlado de verdade: se o pai ignorar o `onChange`, o widget volta ao `value` da prop.
- `onChange` trocado a cada render é seguro (lido por ref).
- Toda mudança de `options`, `value` ou `disabled` remonta o widget; passe `options` memorizado para não remontar à toa.

## CSS
- Wrapper inserido logo após o `<select>`: `.dk-custom-select-wrapper`; gatilho `.dk-form-input.dk-custom-select-trigger` (+ `--open`, `--disabled`); texto `.dk-custom-select-value`; seta `.dk-custom-select-arrow`.
- Lista: `.dk-custom-select-dropdown` (com `.dk-scrollbar`); itens `.dk-custom-select-option`, selecionado `.dk-custom-select-option--active`, check `.dk-custom-select-check`.
- O `<select>` original recebe `.dk-hidden` e `.customized`.
- Tokens: `--dk-brand` (borda em hover/aberto), `--dk-accent` (check), `--dk-surface`, `--dk-border`, `--dk-radius-sm`, `--dk-text-muted`/`--dk-text-faint`, `--dk-z-dropdown` (z-index da lista).
- Lista com no máximo 240px de altura e largura mínima de 120px.

## Acessibilidade e teclado
- Gatilho é `<button>` com `aria-haspopup="listbox"` e `aria-expanded`; lista `role="listbox"`, itens `role="option"` com `aria-selected`.
- Teclado no gatilho: `Enter`/`Espaço` abre/fecha; `Escape` fecha; `ArrowUp`/`ArrowDown`/`Home`/`End` **escolhem** a opção vizinha/primeira/última na hora (gravam e disparam `change`), como num `<select>` nativo fechado.

## Armadilhas

- **O widget se ressincroniza sozinho** (desde 0.1.1) quando o `<select>` muda por fora: opções adicionadas/removidas/renomeadas e `disabled` (MutationObserver), evento `change` disparado pelo host, e `select.value = x` sem evento (corrigido ao abrir). É o que faz funcionar com AngularJS `ng-options`, que preenche as opções depois do `CustomSelect()`. Trocar só o valor por código sem disparar `change` deixa o rótulo desatualizado até o próximo clique.
- **Nada observa o `<select>`**: mudou opções, valor ou `disabled` via JS (ou o digest do Angular), chame `CustomSelect(container)` de novo.
- A lista é movida para `document.body` ao abrir (`position: fixed`), para não ser cortada por `overflow`; CSS escopado no container não alcança a lista aberta.
- Qualquer clique no documento, `resize` ou scroll (inclusive de painel interno) fecha todos os dropdowns — os listeners são globais e ligados ao importar o módulo.
- Só `select.dk-form-input` ou `select.form-input` é customizado; outro `<select>` é ignorado em silêncio.
- `<option disabled>` e `<optgroup>` não têm tratamento: a opção desabilitada aparece e pode ser escolhida.
