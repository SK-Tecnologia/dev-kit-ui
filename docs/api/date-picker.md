# DatePicker

> Calendário popup para um `<input type="text">` existente, nos modos `date` (dd/mm/aaaa), `datetime` (dd/mm/aaaa hh:mm) e `time` (hh:mm), com máscara de digitação.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<DateInput/>` · **Global (addon/CDN):** `window.DatePicker` (também `window.DevKitUI.DatePicker`)

## Quando usar
- Campo de data/hora em formato brasileiro, com idioma e visual da tela (os pickers nativos seguem o idioma do sistema e não são estilizáveis).
- Telas com markup pronto `.dk-input-cal-wrap` > `input` + `.dk-btn-cal` (o legado `.input-cal-wrap`/`.btn-cal` também é aceito).
- **Não use** para período com dois campos num painel de filtros: o [FilterPanel](filter-panel.md) já monta `type: 'period'`.
- **Não use** em formulário montado por configuração: o [DynamicFields](dynamic-fields.md) já liga o calendário nos tipos `date`/`datetime`/`time`.

## Uso rápido
### ESM
```js
import {DatePicker} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

// Markup (precisa existir ANTES do attachTo):
// <div class="dk-input-cal-wrap">
//     <input type="text" id="dtInicio" placeholder="dd/mm/aaaa">
//     <button type="button" class="dk-btn-cal" aria-label="Abrir calendário">...</button>
// </div>
const picker = new DatePicker();
picker.attachTo('dtInicio');               // 'date' (padrão)
picker.attachTo('dtFim', 'datetime');
picker.attachTo(document.getElementById('hrIni'), 'time');

document.getElementById('dtInicio').addEventListener('change', (e) => console.log(e.target.value));
// no unmount:
picker.destroy();
```
### React
```jsx
import {useState} from 'react';
import {DateInput} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Periodo() {
    const [inicio, setInicio] = useState('');
    return <DateInput value={inicio} onChange={setInicio} type="date" aria-label="Calendário da data inicial" />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<script>
    var picker = new DatePicker({texts: {now: 'Agora', ok: 'Confirmar'}});
    picker.attachTo('dtInicio');
    picker.attachTo('dtFim', 'datetime');
</script>
```

## Opções
Construtor: `new DatePicker(options?)`.

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `texts` | `DatePickerTexts` | `DatePicker.DEFAULT_TEXTS` | Sobrescreve os textos exibidos (mesclado com o padrão). Lido só no construtor. |

`DatePickerTexts`:

| Campo | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `months` | `string[]` (12) | `'Janeiro'`…`'Dezembro'` | Nomes dos meses. |
| `weekdays` | `string[]` (7) | `D S T Q Q S S` | Iniciais, a partir de domingo. |
| `now` | `string` | `'Agora'` | Botão (só `datetime`/`time`). |
| `ok` | `string` | `'OK'` | Botão (só `datetime`/`time`). |
| `prevMonth` / `nextMonth` | `string` | `'Mês anterior'` / `'Próximo mês'` | `aria-label` das setas. |
| `hour` / `minute` | `string` | `'Hora'` / `'Minuto'` | `aria-label` dos selects de hora. |

Parâmetros de `attachTo(input, type?)`:

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `input` | `HTMLInputElement \| string` | — | Elemento ou `id`. Sem `id`, o componente gera um (`dk-dp-...`). |
| `type` | `'date' \| 'datetime' \| 'time'` | `'date'` | Valor desconhecido vira `'date'` **com um `console.warn`** (uma vez por tipo, por página) — ex.: `'DATA_HORA'` do dicionário precisa ser traduzido para `'datetime'` pelo host. `undefined`/`''` usam o padrão sem aviso. Também em `DatePicker.TYPE_DATE`/`TYPE_DATETIME`/`TYPE_TIME`. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `attachTo(input, type?)` | `void` | Liga máscara, validação no blur, tecla "h" e o botão do calendário. Idempotente por **elemento**: religar o mesmo `<input>` só atualiza o `type`; se o input daquele `id` foi recriado, o antigo é solto e o novo é ligado. |
| `togglePicker(fieldId)` | `void` | Abre/fecha o popup do campo (fecha os outros). |
| `closePicker(fieldId)` | `void` | Fecha o popup do campo. |
| `destroy()` | `void` | Solta os listeners deste picker e remove os popups que ele criou. |
| `parseValue(raw, type)` | `string \| null` | Normaliza texto digitado para o formato do tipo; `null` se inválido. A data precisa de 8 dígitos (dia e mês com 2 dígitos); `/`, `-`, `.` ou espaço como separador: `01022026`, `01-02-2026` e `01/02/2026` valem, `1/2/2026` não. Data inexistente (`31/02/2026`) é inválida. Hora precisa de 4 dígitos. Em `datetime`, data sem hora vira `00:00`. |
| `maskInput(raw, type)` | `string` | Máscara progressiva (a mesma aplicada no `input`). |
| `nowStr(type)` | `string` | "Agora" no formato do tipo. |

Os demais métodos públicos (`renderPicker`, `adjustAlignment`, `commit`, `pickDay`, `shiftMonth`, `setNow`, `parseDateOnly`, `parseTimeOnly`, `clipLimit`...) são internos do fluxo do popup.

## Eventos (callbacks)
Não há callbacks: o componente escreve no `<input>` e dispara `change` (com `bubbles: true`).

| Evento DOM | Alvo | Quando dispara |
| --- | --- | --- |
| `change` | o `<input>` | Ao escolher um dia (`date`), ao clicar "OK" (`datetime`/`time`) e ao pressionar `h`/`H`. Também o `change` nativo quando o usuário digita e sai do campo. |

## React
`<DateInput/>` desenha o wrapper, o `<input>` e o botão, e liga um `DatePicker` próprio.

| Prop | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `value` | `string` | — | Texto já no formato do `type` (não é `Date`). |
| `onChange` | `(valor: string) => void` | — | Só com valor **válido e normalizado** (ou `''` ao esvaziar): no calendário, na tecla `h`, no `change` de edição manual e depois da normalização do `blur`. Texto inválido/incompleto não dispara; o mesmo valor não é repetido. |
| `type` | `'date' \| 'datetime' \| 'time'` | `'date'` | Trocar recria o picker. |
| `disabled` | `boolean` | — | Também adiciona `.dk-input-cal-wrap--disabled`. |
| `placeholder` | `string` | `dd/mm/aaaa` · `dd/mm/aaaa hh:mm` · `hh:mm` | |
| `texts` | `DatePickerTexts` | — | Lido só na montagem (e quando `type` muda). |
| `className` | `string` | — | Somado ao wrapper. |
| `aria-label` | `string` | `'Abrir calendário'` | Do **botão** do calendário. |

- Sem `ref`. O `id` do input é gerado (`dk-date-<useId>`).
- `value` só é escrito no input quando diverge, para não atropelar a digitação.

## CSS
- Wrapper `.dk-input-cal-wrap` (classe compartilhada; `--disabled`, `.dk-invalid` quando o valor digitado é inválido), botão `.dk-btn-cal`.
- Popup `.dk-date-picker` (anexado dentro do wrapper, `id="dk-date-picker-<idDoInput>"`) com `--open`, `--right` (alinha pela direita), `--up` (abre para cima), `--fixed` (fugiu para a viewport).
- Partes: `.dk-date-picker-nav`, `.dk-date-picker-month-label`, `.dk-date-picker-grid`, `.dk-date-picker-weekday`, `.dk-date-picker-day` (+ `--today`, `--selected`, `--empty`), `.dk-date-picker-time-row`, `.dk-date-picker-hour`/`-minute`, `.dk-date-picker-actions`, `.dk-date-picker-btn-ok`, `.dk-date-picker-btn-link`.
- Tokens: `--dk-brand`/`--dk-brand-light`/`--dk-brand-hover` (dia selecionado, foco), `--dk-danger` (`.dk-invalid`), `--dk-surface`, `--dk-border`/`--dk-border-soft`, `--dk-text-muted`/`--dk-text-faint`.

## Acessibilidade e teclado
- `h`/`H` no campo preenche com "agora" (e dispara `change`).
- `Escape` em qualquer lugar fecha todos os popups.
- Setas de mês e selects de hora/minuto têm `aria-label` (de `texts`). Não há navegação por setas entre os dias do calendário.

## Armadilhas
- Tipo fora de `'date' | 'datetime' | 'time'` não lança: cai em `'date'` e avisa no console uma vez. Se o campo perde a hora, procure o aviso `[DatePicker] tipo desconhecido`.
- O markup tem de existir antes: sem um ancestral `.dk-input-cal-wrap` (ou `.input-cal-wrap`), `attachTo` não liga nada.
- `attachTo` é idempotente **por elemento**: depois de recriar o DOM (innerHTML refeito) chame `attachTo` de novo — o input novo com o mesmo id é religado e os listeners do antigo são soltos. Sem chamar de novo, o input novo fica sem máscara e sem calendário.
- Se `attachTo` rodar antes de o input estar dentro do wrapper, nada é ligado nem marcado; chame de novo quando o markup estiver completo.
- No core, o `change` nativo carrega o texto como digitado, **inclusive inválido ou incompleto** (`12/0`); a normalização/validação acontece no `blur` (que marca `.dk-invalid`) e não dispara `change`. O `<DateInput/>` do React já filtra isso (só emite valor válido, inclusive após o blur).
- A tecla `h` é interceptada: não dá para digitar "h" no campo.
- Clique fora de qualquer `.dk-input-cal-wrap` fecha os popups; os listeners globais (`click`/`keydown` no `document`) são ligados na primeira instância e nunca soltos.
- O valor é texto (`dd/mm/aaaa`), nunca `Date`: conversão e fuso ficam com o host.
