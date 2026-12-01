/**
 * Tela de listagem + cadastro com as configurações de grade, formulário e
 * abas de vínculo prontas.
 *
 *   const tela = useRef(null);
 *   <CrudScreen ref={tela} title="Pedidos" storageKey="pedidos" columns={COLUNAS}
 *               loadList={({page, pageSize, filters}) => api.listar(...)}
 *               loadSchema={() => api.campos()}
 *               saveRecord={(data) => api.salvar(data)} />
 *   tela.current.reload();
 *
 * O `ref` expõe `{instance, reload(), openRecord(row), newRecord(), backToList(),
 * save(), getRecord(), getMode(), getValues()}`.
 */
export const CrudScreen: import("react").ForwardRefExoticComponent<import("react").RefAttributes<any>>;
export default CrudScreen;
