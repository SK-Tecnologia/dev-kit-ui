/**
 * Abas de vínculo de um registro: carga sob demanda, contador e CRUD por aba.
 *
 *   const abas = useRef(null);
 *   <LinkedTabs ref={abas} context={pedido}
 *               tabs={[{id: 'itens', title: 'Itens', fields, load, save, remove}]}
 *               onConfigure={abrirEditor} />
 *   abas.current.reload('itens');
 *
 * Trocar a referência de `context` zera as abas e recarrega as abertas.
 * O `ref` expõe `{instance, reload(id?), save(id), setActiveTab(id), getActiveTab(), getRows(id)}`.
 */
export const LinkedTabs: import("react").ForwardRefExoticComponent<import("react").RefAttributes<any>>;
export default LinkedTabs;
