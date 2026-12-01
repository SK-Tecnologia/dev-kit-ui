# Pagination

> Paginador "‹ anterior · X–Y de Z · próximo ›" com seletor de registros por página; só avisa a intenção via `onPageChange`.

**Pacote:** `@sk-tecnologia/dev-kit-ui` · **React:** `<Pagination/>` · **Global (addon/CDN):** `window.Pagination` (também `window.DevKitUI.Pagination`)

## Quando usar
- Lista paginada no servidor: o host recebe `{page, pageSize}`, busca de novo e redesenha.
- Grade própria que precisa só do controle de página, sem o resto de uma grade.
- **Não use** para navegar entre registros de um formulário (primeiro/anterior/próximo/último): use [FormToolbar](form-toolbar.md).

## Uso rápido
### ESM
```js
import {Pagination} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const el = document.getElementById('paginacao');
const pag = new Pagination({
    page: 1,
    pageSize: 20,
    total: 137,
    onPageChange: async ({page, pageSize}) => {
        const {total} = await carregar(page, pageSize);
        pag.options.total = total;   // page/pageSize já foram gravados pelo componente
        pag.mount(el);               // redesenho é responsabilidade do host
    }
});
pag.mount(el);
```
### React
```jsx
import {useState} from 'react';
import {Pagination} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Lista({total}) {
    const [pg, setPg] = useState({page: 1, pageSize: 20});
    return <Pagination page={pg.page} pageSize={pg.pageSize} total={total} onPageChange={setPg} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="paginacao"></div>
<script>
    const el = document.getElementById('paginacao');
    const pag = new Pagination({page: 1, pageSize: 10, total: 95,
        onPageChange: () => pag.mount(el)});
    pag.mount(el);
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `page` | `number` | `1` | Página atual, base 1. `0`/ausente vira 1. |
| `pageSize` | `number` | `20` | Registros por página. |
| `total` | `number` | `0` | Total de registros. |
| `pageSizes` | `number[]` | `[10, 20, 50, 100]` | Opções do seletor (rótulo `"N/página"`). O menor valor decide se o seletor aparece com uma página só (veja `mount`). |
| `onPageChange` | `({page, pageSize}) => void` | — | Intenção de mudar de página ou de tamanho. |

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new Pagination(options?)` | `Pagination` | Guarda `options` por referência em `.options`. |
| `mount(el)` | `void` | Desenha no container. Com mais de uma página (`total > pageSize`), a faixa completa. Com uma página só mas `total >` menor valor de `pageSizes`, só o "X–Y de Z" e o seletor de tamanho (sem anterior/próximo; raiz ganha `.dk-pagination--single-page`). Com `total <=` menor valor de `pageSizes` (inclusive `0`), esvazia o container. Repetir no mesmo container não acumula listener. |
| `destroy()` | `void` | Solta os listeners do container. Idempotente. Não limpa o HTML. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onPageChange` | `{page, pageSize}` | Clique em "anterior" (se `page > 1`), "próximo" (se `page < totalPáginas`) ou troca no seletor de tamanho — neste caso `page` volta para `1`. |

## React
- Props = opções + `className` (no `<div>` container). Componente **controlado**: `page`/`pageSize` vêm do seu estado; `onPageChange` só avisa.
- Qualquer mudança de `page`, `pageSize`, `total`, `pageSizes` ou da identidade de `onPageChange` redesenha (o redesenho é barato; `onPageChange` inline funciona, só redesenha a cada render).
- `pageSizes` é comparado por referência: um array literal novo a cada render força redesenho.
- Sem `ref`.

## CSS
- Raiz: `.dk-pagination` (+ `.dk-pagination--single-page` quando só o seletor aparece); partes `.dk-pagination-btn` (`data-action="prev" | "next"`), `.dk-pagination-info`, `.dk-pagination-size` (também `.dk-form-input`, `data-action="size"`).
- Tokens que mais afetam: `--dk-brand`, `--dk-brand-light`, `--dk-brand-dark`, `--dk-border`, `--dk-surface`, `--dk-text-muted`.

## Acessibilidade e teclado
Botões nativos (com `disabled` nas extremidades) e `<select>` com `aria-label="Registros por página"`; navegação por Tab padrão.

## Armadilhas
- **Com uma página só, a navegação some mas o seletor fica** enquanto `total >` menor valor de `pageSizes`: quem escolheu 100/página com 80 registros ainda consegue voltar para 20. Só quando `total <=` menor tamanho (ou `0`) o container fica vazio — aí trocar o tamanho não mudaria nada.
- **Não se redesenha sozinho.** Ao disparar, o componente grava `page`/`pageSize` em `this.options` (mutação do objeto que você passou), mas não chama `mount()`. No vanilla, chame `mount(el)` de novo.
- `mount()` sem argumento não faz nada (diferente do `InfoCard`).
- Um `pageSize` fora de `pageSizes` deixa o `<select>` mostrando a primeira opção, embora a conta "X–Y de Z" use o valor real.
- Textos ("anterior", "próximo", "de", "/página") são fixos — não há opção de rótulo.
