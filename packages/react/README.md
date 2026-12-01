# @sk-tecnologia/dev-kit-ui-react

Wrappers React de **todos** os componentes de [`@sk-tecnologia/dev-kit-ui`](https://github.com/SK-Tecnologia/dev-kit-ui): componente React para o que desenha num container (`<DataGrid/>`, `<Tree/>`, `<DynamicPanel/>`…) e hook para modais, popovers e controllers (`useToast`, `useConfirm`, `useSearchModal`, `useTreeDragDrop`…).

```bash
npm install @sk-tecnologia/dev-kit-ui @sk-tecnologia/dev-kit-ui-react
```

```jsx
import {DataGrid, useToast} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

export function Lista({rows}) {
    const toast = useToast();
    return (
        <DataGrid columns={[{field: 'name', label: 'Nome'}]} rows={rows}
                  onRowSelect={(row) => row && toast.info('Selecionado', row.name)} />
    );
}
```

Props têm os mesmos nomes das opções do core; callbacks podem ser arrow inline. Referência de cada componente (seção "React"): [docs/api](https://github.com/SK-Tecnologia/dev-kit-ui/tree/main/docs/api). Instalação via GitHub Packages: [README do repositório](https://github.com/SK-Tecnologia/dev-kit-ui#readme).
