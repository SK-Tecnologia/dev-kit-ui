# @sk-tecnologia/dev-kit-ui

Componentes de UI em JavaScript vanilla, **sem dependências de runtime**, genéricos e com API em inglês. ESM, CJS, bundle IIFE para `<script>` e tipos `.d.ts`.

```js
import {DataGrid, Toast} from '@sk-tecnologia/dev-kit-ui';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

new DataGrid({
    columns: [{field: 'name', label: 'Nome'}],
    rows: [{id: 1, name: 'Bomba'}],
    onRowSelect: (row) => Toast.info('Selecionado', row ? row.name : 'nenhum')
}).mount(document.getElementById('grade'));
```

Sem bundler: `dist/dev-kit-ui.global.js` + `dist/dev-kit-ui.global.css` publicam `window.DataGrid`, `window.Toast`… e `window.DevKitUI` — também pelo CDN `https://cdn.jsdelivr.net/gh/SK-Tecnologia/dev-kit-ui@cdn-<versão>/core/dev-kit-ui.global.js`.

- Referência de cada componente: `docs/<componente>.md` dentro deste pacote, ou [docs/api no GitHub](https://github.com/SK-Tecnologia/dev-kit-ui/tree/main/docs/api).
- Para assistentes de IA: `llms.txt` e `llms-full.txt` dentro deste pacote.
- Instalação (GitHub Packages exige `.npmrc` com token `read:packages`), CDN e exemplos: [README do repositório](https://github.com/SK-Tecnologia/dev-kit-ui#readme).
