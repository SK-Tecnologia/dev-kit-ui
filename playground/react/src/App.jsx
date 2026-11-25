import {useState} from 'react';
import {SkPaginador, SkInfoCard, useSkToast, useSkTooltip, useSkConfirm} from '@sk-ui/react';
import '@sk-ui/core/sk-ui.css';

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

export default function App() {
    const toast = useSkToast();
    const confirmar = useSkConfirm();
    useSkTooltip({atrasoMs: 600});

    const [pagina, setPagina] = useState(1);
    const [tamanhoPagina, setTamanhoPagina] = useState(10);

    async function aoExcluir() {
        const ok = await confirmar({
            type: 'danger',
            title: 'Excluir registro?',
            message: 'Esta ação de exemplo não faz nada de verdade.'
        });
        if (ok) {
            toast.success('Excluído', 'O registro de exemplo foi removido.');
        } else {
            toast.info('Cancelado', 'Nada foi alterado.');
        }
    }

    return (
        <div style={{padding: 32, fontFamily: 'Inter, sans-serif', color: '#0f172a', maxWidth: 720}}>
            <h1 style={{fontFamily: 'Poppins, sans-serif', fontSize: '1.25rem', margin: '0 0 4px'}}>
                sk-ui · playground React
            </h1>
            <p style={{margin: '0 0 28px', color: '#64748b', fontSize: '0.875rem'}}>
                Os mesmos componentes do playground vanilla, consumidos como React.
            </p>

            <section style={{marginBottom: 32}}>
                <div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
                    <button style={estiloBtn} onClick={() => toast.success('Salvo', 'Registro gravado.')}>toast success</button>
                    <button style={estiloBtn} onClick={() => toast.error('Erro', 'Falha ao salvar.')}>toast error</button>
                    <button style={estiloBtn} onClick={aoExcluir}>confirmar exclusão</button>
                    <button style={estiloBtn} data-sk-tooltip="Tooltip da biblioteca, não o title do browser.">
                        passe o mouse
                    </button>
                </div>
            </section>

            <section style={{marginBottom: 32}}>
                <SkInfoCard icone="info" titulo="Conflitos de agenda">
                    <p style={{margin: 0}}>
                        Este corpo é <strong>JSX de verdade</strong> renderizado por portal dentro do
                        card — o core desenha só o chassi.
                    </p>
                </SkInfoCard>
            </section>

            <section>
                <SkPaginador
                    pagina={pagina}
                    tamanhoPagina={tamanhoPagina}
                    total={137}
                    onMudarPagina={({pagina: p, tamanhoPagina: t}) => {
                        setPagina(p);
                        setTamanhoPagina(t);
                    }}
                />
            </section>
        </div>
    );
}
