/**
 * build-llms.mjs
 * ----------------------------------------------------------------------------
 * Gera os arquivos de documentacao para IAs (convencao https://llmstxt.org):
 *   - llms.txt       indice curto com links para cada documento
 *   - llms-full.txt  README + CONVENCOES + toda a referencia docs/api/*.md num
 *                    arquivo so, para colar no contexto de um assistente
 * e copia os dois para packages/core/ (vao junto no pacote npm, entao quem
 * instala a lib tem a referencia em node_modules/@sk-tecnologia/dev-kit-ui/).
 *
 *   node tools/build-llms.mjs
 */
import fs from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (p) => fs.readFileSync(resolve(raiz, p), 'utf8').trim();
const REPO = 'https://github.com/SK-Tecnologia/dev-kit-ui/blob/main/';

const apis = fs.readdirSync(resolve(raiz, 'docs/api')).filter((f) => f.endsWith('.md')).sort();
const resumo = (arq) => {
    const linha = ler('docs/api/' + arq).split('\n').find((l) => l.startsWith('> '));
    return linha ? linha.slice(2).trim() : '';
};
const titulo = (arq) => ler('docs/api/' + arq).split('\n')[0].replace(/^#\s*/, '');

const indice = [
    '# dev-kit-ui',
    '',
    '> Biblioteca de componentes de UI vanilla JS (zero dependencias de runtime) da SK Tecnologia, com wrappers React. '
        + 'Pacotes @sk-tecnologia/dev-kit-ui (core) e @sk-tecnologia/dev-kit-ui-react no GitHub Packages; bundle IIFE '
        + '(window.Toast, window.DataGrid...) servido pelo jsDelivr para uso com <script>. API publica em ingles; '
        + 'componentes genericos (sem regra de dominio) com o padrao new X(options) + mount(el) + destroy().',
    '',
    'Leia primeiro AGENTS.md (como usar e como contribuir) e docs/CONVENCOES.md (regras de nome e de API).',
    '',
    '## Guias',
    '',
    '- [README](' + REPO + 'README.md): instalacao (npm e CDN), uso rapido em ESM, React e script classico',
    '- [AGENTS.md](' + REPO + 'AGENTS.md): instrucoes para assistentes de IA',
    '- [Guia de telas](' + REPO + 'docs/GUIA-TELAS.md): passo a passo de uma tela de cadastro com o CrudScreen (front, campos dinamicos, preferencias, backend Sankhya)',
    '- [Backend Sankhya](' + REPO + 'docs/BACKEND-SANKHYA.md): MTL_TELACONFIG e jar do motor de telas (backend-sankhya/): o que usamos, por que MTL_TELA* saiu e como instalar',
    '- [Convencoes](' + REPO + 'docs/CONVENCOES.md): API em ingles, ciclo de vida, nomes de opcoes e callbacks',
    '- [Arquitetura](' + REPO + 'docs/ARQUITETURA.md): builds, tokens CSS, icones, fronteira de pacotes',
    '- [Migracao](' + REPO + 'docs/MIGRACAO.md): como trocar os componentes Sk* de um addon Sankhya pela lib',
    '',
    '## Referencia de componentes',
    '',
    ...apis.map((a) => '- [' + titulo(a) + '](' + REPO + 'docs/api/' + a + '): ' + resumo(a)),
    ''
].join('\n');

const completo = [
    indice,
    '\n---\n',
    ler('README.md'),
    '\n---\n',
    ler('AGENTS.md'),
    '\n---\n',
    ler('docs/CONVENCOES.md'),
    '\n---\n',
    ler('docs/GUIA-TELAS.md'),
    '\n---\n',
    ler('docs/BACKEND-SANKHYA.md'),
    ...apis.map((a) => '\n---\n\n' + ler('docs/api/' + a))
].join('\n') + '\n';

for (const destino of ['.', 'packages/core']) {
    fs.writeFileSync(resolve(raiz, destino, 'llms.txt'), indice);
    fs.writeFileSync(resolve(raiz, destino, 'llms-full.txt'), completo);
}
// Referencias da skill do Claude (claude-plugin/skills/dev-kit-ui-telas): mesma fonte da documentacao.
const SKILL_REFS = resolve(raiz, 'claude-plugin/skills/dev-kit-ui-telas/references');
fs.mkdirSync(resolve(SKILL_REFS, 'api'), {recursive: true});
fs.writeFileSync(resolve(SKILL_REFS, 'GUIA-TELAS.md'), ler('docs/GUIA-TELAS.md'));
fs.writeFileSync(resolve(SKILL_REFS, 'BACKEND-SANKHYA.md'), ler('docs/BACKEND-SANKHYA.md'));
['crud-screen', 'linked-tabs', 'field-schema', 'sankhya-adapters', 'dynamic-panel', 'dynamic-fields', 'grid-toolbar',
    'field-layout-editor', 'grid-column-config', 'data-grid', 'filter-panel', 'form-toolbar', 'search-modal', 'lookup-suggest']
    .forEach((nome) => fs.writeFileSync(resolve(SKILL_REFS, 'api', nome + '.md'), ler('docs/api/' + nome + '.md')));

console.log('llms.txt e llms-full.txt gerados (' + apis.length + ' referencias, '
    + Math.round(completo.length / 1024) + ' KB)');
