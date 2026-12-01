# FileGallery

> Mosaico de cartões para uma lista de arquivos: imagem vira miniatura, os demais tipos viram ícone colorido por extensão; clicar seleciona, o botão próprio baixa.

**Pacote:** `@sk-tecnologia/dev-kit-ui` (também exporta `FILE_TYPE_ICONS` e `IMAGE_TYPES`) · **React:** `<FileGallery/>` · **Global (addon/CDN):** `window.FileGallery` (também `window.DevKitUI.FileGallery`; as constantes em `DevKitUI.files.FILE_TYPE_ICONS`/`IMAGE_TYPES`)

## Quando usar
- Anexos/documentos de um registro com um painel de detalhe ao lado alimentado pela seleção.
- Galeria simples de imagens com download.
- **Não use** para upload: o componente só lista e baixa.
- **Não use** para listagem tabular de arquivos com metadados em colunas: use [DataGrid](data-grid.md).

## Uso rápido
### ESM
```js
import {FileGallery} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const galeria = new FileGallery({
    items: [
        {id: 1, name: 'Manual.pdf', type: 'PDF', url: 'https://.../manual.pdf'},
        {id: 2, name: 'Foto.jpg', type: 'JPG', url: 'https://.../foto.jpg'}
    ],
    onSelect: (item) => mostrarDetalhe(item)   // null = desselecionou
});
galeria.mount(document.getElementById('docs'));
```
### React
```jsx
import {useState} from 'react';
import {FileGallery} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

function Anexos({anexos}) {
    const [sel, setSel] = useState(null);
    return <FileGallery items={anexos} selectedItemKey={sel}
                        onSelect={(item) => setSel(item ? item.id : null)} />;
}
```
### Script clássico (CDN / addon)
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.css">
<script src="https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-0.1.0/core/dev-kit-ui.global.js"></script>
<div id="docs" style="height: 320px"></div>
<script>
    new FileGallery({
        items: [{id: 1, name: 'Laudo.pdf', type: 'PDF', url: urlPronta}],
        onSelect: (item) => console.log(item)
    }).mount(document.getElementById('docs'));
</script>
```

## Opções
| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` | `FileGalleryItem[]` | `[]` | Arquivos (tabela abaixo). |
| `selectedItemKey` | `string\|number\|null` | `null` | Cartão selecionado. Comparado como texto. |
| `emptyText` | `string` | `'Nenhum item'` | Texto sem itens. |
| `getItemKey` | `(item) => string\|number` | `item.id` | Chave do item. |
| `iconByType` | `Record<string, {icon, variant}>` | `FILE_TYPE_ICONS` | **Substitui** (não mescla) o mapa tipo → ícone. Chaves em MAIÚSCULAS. |
| `onSelect` | `(item \| null) => void` | — | Ver Eventos. |
| `onDownload` | `(item) => void` | — | Ver Eventos. Sem ela, o download é interno (`FileGallery.downloadFile`, só para item com `url`). |

### `FileGalleryItem`
| Campo | Tipo | Descrição |
| --- | --- | --- |
| `id` | `string\|number` | Chave padrão. |
| `name` | `string` | Rótulo do cartão e nome sugerido no download. Sem nome: "(sem descrição)". |
| `type` | `string` | Extensão (`PDF`, `png`…), sem diferenciar caixa. Define miniatura × ícone. |
| `url` | `string` | URL pronta. O componente nunca monta endpoint. Também é o `src` da miniatura. |

### Constantes exportadas
- `IMAGE_TYPES` — `{PNG, JPEG, JPG, GIF, WEBP}`: tipos desenhados como miniatura (`<img loading="lazy">`).
- `FILE_TYPE_ICONS` — mapa padrão:

| Tipo | `icon` | `variant` |
| --- | --- | --- |
| `PDF` | `file-text` | `pdf` |
| `DOC`, `DOCX` | `file-text` | `doc` |
| `XLS`, `XLSX`, `CSV` | `table` | `xls` |
| `XML`, `JSON` | `code` | `xml` |
| outros | `file-text` | `default` |

`variant` vira a classe `.dk-file-gallery-icon--<variant>`; uma variante nova precisa do seu CSS. As cores das variantes padrão vêm das variáveis `--dk-file-gallery-{pdf,doc,xls,xml}-{color,bg}` (ver CSS).

## Métodos
| Método | Retorno | Descrição |
| --- | --- | --- |
| `new FileGallery(options?)` | `FileGallery` | — |
| `mount(host)` | `void` | (Re)desenha em `host`. Idempotente no mesmo host. Chame de novo após alterar `.options`. |
| `destroy()` | `void` | Solta o listener do host (não limpa o HTML). |
| `FileGallery.downloadFile(url, fileName?, {signal}?)` *(estático)* | `Promise<boolean>` | `fetch(url, {mode: 'cors'})` + `<a download>` sobre o Blob. Se falhar (CORS, rede, status ≠ 2xx), abre `window.open(url, '_blank', 'noopener')` e resolve `false`. Com `signal` (de um `AbortController`) abortado, resolve `false` **sem** abrir aba. |

## Eventos (callbacks)
| Callback | Argumentos | Quando dispara |
| --- | --- | --- |
| `onSelect` | `(item \| null)` | Clique no cartão. Clicar no cartão já selecionado deseleciona e envia `null`. Disparado **depois** do redesenho. |
| `onDownload` | `(item)` | Clique no botão de baixar — inclusive para item **sem** `url` (o host decide como obter o arquivo). Substitui o download interno. |

## React
- Props = opções. `onSelect`/`onDownload` podem ser inline.
- `items`, `selectedItemKey`, `emptyText`, `getItemKey`, `iconByType` redesenham ao mudar de identidade.
- O `ref` expõe `{instance}`.

## CSS
- Raiz: `.dk-file-gallery` (grid de cartões, com `.dk-scrollbar`); vazio: `.dk-file-gallery-empty`.
- Cartão: `.dk-file-gallery-card`, `.dk-file-gallery-card--active`, `.dk-file-gallery-check`, `.dk-file-gallery-thumb`, `.dk-file-gallery-icon` + `--pdf|--doc|--xls|--xml|--default`, `.dk-file-gallery-type-tag`, `.dk-file-gallery-footer`, `.dk-file-gallery-name`, `.dk-file-gallery-download`.
- Variáveis próprias (definidas em `.dk-file-gallery`): `--dk-file-gallery-pdf-color`/`-bg` (padrão `--dk-danger`/`--dk-danger-bg`), `--dk-file-gallery-doc-color`/`-bg` (`--dk-info`/`--dk-info-bg`), `--dk-file-gallery-xls-color`/`-bg` (`--dk-success` / mistura dele com `--dk-surface`), `--dk-file-gallery-xml-color`/`-bg` (`--dk-warning`/`--dk-warning-bg`). Redefina-as para tematizar.
- Tokens: `--dk-brand`, `--dk-brand-light` (ativo/hover), `--dk-surface`, `--dk-border-soft`, `--dk-danger*`, `--dk-info*`, `--dk-success`, `--dk-warning*`.
- Dê altura ao host se quiser scroll interno.

## Acessibilidade e teclado
- Cartões têm `role="button"`, `tabindex="0"` e `aria-pressed`; recebem foco por Tab e **Enter/Espaço** selecionam/desselecionam (o foco volta ao mesmo cartão após o redesenho).
- O botão de baixar é `<button>` com `aria-label="Baixar"`. Miniaturas usam `name` como `alt`.

## Armadilhas
- O componente **muta `options.selectedItemKey`** ao clicar (grava a chave lida do DOM, string). Em React, controle `selectedItemKey`, senão a seleção se perde no próximo re-render.
- Clicar no cartão só seleciona; não abre nem pré-visualiza o arquivo.
- Item sem `url` **chama `onDownload`** quando ela existe; sem `onDownload`, o botão não faz nada (o download interno precisa de `url`).
- O download interno depende de CORS no servidor do arquivo; sem isso cai para abrir em nova aba (sujeito a bloqueador de pop-up).
- É o único componente do catálogo que faz rede (só no download interno).
