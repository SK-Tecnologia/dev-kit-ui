import {useRef, useState} from 'react';
import {
    Pagination, InfoCard, Select, DateInput,
    useToast, useTooltip, useConfirm, useTreeResizer
} from '@sk-tecnologia/dev-kit-ui-react';
import '@sk-tecnologia/dev-kit-ui/dev-kit-ui.css';

const estiloBtn = {
    height: 36,
    padding: '0 14px',
    borderRadius: 10,
    cursor: 'pointer',
    border: '1px solid #e2e8f0',
    background: '#fff',
    fontWeight: 600,
    fontSize: '0.8125rem',
    fontFamily: 'Poppins, sans-serif'
};

const estiloSecao = {marginBottom: 32};
const estiloTitulo = {
    fontFamily: 'Poppins, sans-serif',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '.04em',
    color: '#94a3b8',
    margin: '0 0 10px'
};

const SITUACOES = [
    {value: 'A', label: 'Ativo'},
    {value: 'I', label: 'Inativo'},
    {value: 'R', label: 'Em reforma'}
];

export default function App() {
    const toast = useToast();
    const confirmar = useConfirm();
    useTooltip({delayMs: 600});

    const [pagina, setPagina] = useState(1);
    const [tamanhoPagina, setTamanhoPagina] = useState(10);
    const [situacao, setSituacao] = useState('I');
    const [data, setData] = useState('');
    const [dataHora, setDataHora] = useState('');

    const painelRef = useRef(null);
    const trilhoRef = useRef(null);
    const [largura, setLargura] = useState(null);
    useTreeResizer({
        panelRef: painelRef,
        handleRef: trilhoRef,
        storageKey: 'dev-kit-ui.playground-react.largura',
        defaultWidth: 240,
        minWidth: 140,
        maxWidth: 480,
        onChange: setLargura
    });

    async function aoExcluir() {
        const ok = await confirmar({
            type: 'danger',
            title: 'Excluir registro?',
            message: 'Esta ação de exemplo não faz nada de verdade.'
        });
        toast[ok ? 'success' : 'info'](
            ok ? 'Excluído' : 'Cancelado',
            ok ? 'O registro de exemplo foi removido.' : 'Nada foi alterado.'
        );
    }

    return (
        <div style={{padding: 32, fontFamily: 'Inter, sans-serif', color: '#0f172a', maxWidth: 760}}>
            <h1 style={{fontFamily: 'Poppins, sans-serif', fontSize: '1.25rem', margin: '0 0 4px'}}>
                dev-kit-ui · playground React
            </h1>
            <p style={{margin: '0 0 28px', color: '#64748b', fontSize: '0.875rem'}}>
                Os mesmos componentes do playground vanilla, consumidos como React.
            </p>

            <section style={estiloSecao}>
                <h2 style={estiloTitulo}>Toast · Confirm · Tooltip</h2>
                <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
                    <button style={estiloBtn} onClick={() => toast.success('Salvo', 'Registro gravado.')}>toast success</button>
                    <button style={estiloBtn} onClick={() => toast.error('Erro', 'Falha ao salvar.')}>toast error</button>
                    <button style={estiloBtn} onClick={aoExcluir}>confirmar exclusão</button>
                    <button style={estiloBtn} data-dk-tooltip="Tooltip da biblioteca, não o title do browser.">
                        passe o mouse
                    </button>
                </div>
            </section>

            <section style={estiloSecao}>
                <h2 style={estiloTitulo}>Select · DateInput</h2>
                <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end'}}>
                    <div style={{width: 220}}>
                        <label className="dk-form-label">Situação</label>
                        <Select value={situacao} onChange={setSituacao} options={SITUACOES} aria-label="Situação" />
                    </div>
                    <div style={{width: 220}}>
                        <label className="dk-form-label">Data</label>
                        <DateInput value={data} onChange={setData} type="date" />
                    </div>
                    <div style={{width: 220}}>
                        <label className="dk-form-label">Data e hora</label>
                        <DateInput value={dataHora} onChange={setDataHora} type="datetime" />
                    </div>
                </div>
                <p style={{marginTop: 10, fontSize: '0.8125rem', color: '#64748b'}}>
                    Estado do React: <code>{situacao}</code> · <code>{data || '—'}</code> · <code>{dataHora || '—'}</code>
                </p>
            </section>

            <section style={estiloSecao}>
                <h2 style={estiloTitulo}>InfoCard</h2>
                <InfoCard icon="info" title="Conflitos de agenda">
                    <p style={{margin: 0}}>
                        Este corpo é <strong>JSX de verdade</strong> renderizado por portal dentro do
                        card — o core desenha só o chassi.
                    </p>
                </InfoCard>
            </section>

            <section style={estiloSecao}>
                <h2 style={estiloTitulo}>Pagination</h2>
                <Pagination
                    page={pagina}
                    pageSize={tamanhoPagina}
                    total={137}
                    onPageChange={({page: p, pageSize: t}) => {
                        setPagina(p);
                        setTamanhoPagina(t);
                    }}
                />
            </section>

            <section style={estiloSecao}>
                <h2 style={estiloTitulo}>useTreeResizer</h2>
                <div style={{display: 'flex', height: 180, border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden', background: '#fff'}}>
                    <div ref={painelRef} style={{background: '#f8fafc', padding: 12, fontSize: '.8125rem', overflow: 'auto'}}>
                        Painel redimensionável
                    </div>
                    <div ref={trilhoRef} className="dk-tree-resizer-handle" />
                    <div style={{flex: 1, padding: 12, fontSize: '.8125rem', color: '#64748b'}}>
                        Largura atual: <strong>{largura ? largura + 'px' : '—'}</strong>
                    </div>
                </div>
            </section>
        </div>
    );
}
