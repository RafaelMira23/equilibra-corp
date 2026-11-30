import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const source = new URL('data/pesquisa.json', root);
const page = new URL('index.html', root);
const csv = new URL('data/pesquisa-bem-estar.csv', root);
const verify = process.argv.includes('--check');
const pesquisa = JSON.parse(readFileSync(source, 'utf8'));

function validar({ periodo, participantes, pergunta, multiplasRespostas, respostas }) {
  if (typeof periodo !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(periodo)) {
    throw new Error('O período da pesquisa deve estar no formato AAAA-MM.');
  }
  if (!Number.isInteger(participantes) || participantes < 1) {
    throw new Error('Informe um número inteiro positivo de participantes.');
  }
  if (typeof pergunta !== 'string' || !pergunta.trim() || typeof multiplasRespostas !== 'boolean') {
    throw new Error('Informe a pergunta e se ela permitia múltiplas respostas.');
  }
  if (!Array.isArray(respostas) || respostas.length === 0) {
    throw new Error('Informe pelo menos uma categoria de resposta.');
  }

  const categorias = new Set();
  let total = 0;
  for (const { categoria, pessoas } of respostas) {
    if (typeof categoria !== 'string' || !categoria.trim()) {
      throw new Error('Toda resposta precisa de uma categoria.');
    }
    const chave = categoria.trim().toLocaleLowerCase('pt-BR');
    if (categorias.has(chave)) throw new Error(`Categoria duplicada: ${categoria}.`);
    if (!Number.isInteger(pessoas) || pessoas < 0 || pessoas > participantes) {
      throw new Error(`Contagem inválida para ${categoria}.`);
    }
    categorias.add(chave);
    total += pessoas;
  }
  if (!multiplasRespostas && total > participantes) {
    throw new Error('Uma pergunta de resposta única não pode superar a quantidade de participantes.');
  }
}

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = value => value.replace(/[&<>"']/g, char => htmlEntities[char]);
const formatoPercentual = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function csvText(value) {
  const text = /^[=+@\-\t\r]/.test(value.trimStart()) ? `'${value}` : value;
  return `"${text.replaceAll('"', '""')}"`;
}

function substituirBloco(html, nome, conteudo) {
  const inicio = `<!-- pesquisa:${nome}:inicio -->`;
  const fim = `<!-- pesquisa:${nome}:fim -->`;
  const start = html.indexOf(inicio);
  const end = html.indexOf(fim, start + inicio.length);
  if (start < 0 || end < 0) throw new Error(`Bloco da pesquisa ausente no HTML: ${nome}.`);
  return html.slice(0, start + inicio.length) + conteudo + html.slice(end);
}

validar(pesquisa);
const { periodo, participantes, pergunta, multiplasRespostas, respostas } = pesquisa;
const data = new Date(`${periodo}-01T00:00:00Z`);
const periodoExibido = new Intl.DateTimeFormat('pt-BR', {
  month: 'long', year: 'numeric', timeZone: 'UTC',
}).format(data);
const ordem = [...respostas].sort((a, b) => b.pessoas - a.pessoas);
const dados = ordem.map(({ categoria, pessoas }) => {
  const percentual = (100 * pessoas / participantes).toFixed(1);
  return { categoria, pessoas, percentual, localizado: formatoPercentual.format(Number(percentual)) };
});

const linhas = dados.map(({ categoria, pessoas, percentual, localizado }, index) => `            <li class="bar-row">
              <div><span>${escapeHtml(categoria)}</span><strong data-chart-value data-pessoas="${pessoas}">${localizado}%</strong></div>
              <div class="bar-track" aria-hidden="true"><span class="bar-fill${index === 0 ? ' bar-coral' : ''}" style="--value:${percentual}%"></span></div>
            </li>`).join('\n');

const html = readFileSync(page, 'utf8');
const amostra = `<div class="research-sample"><strong>${participantes}</strong><span>pessoas ouvidas<br><small>Pesquisa Equilibra Corp. · ${periodoExibido}</small></span></div>`;
const chart = `
          <div class="chart-eyebrow"><span>PESQUISA DE CAMPO</span><span>${periodo.slice(0, 4)}</span></div>
          <h3 id="chart-title">${escapeHtml(pergunta)}</h3>
          <p class="chart-caption">Base de cálculo de ${participantes} participantes</p>
          <div class="chart-tools">
            <label class="chart-unit" hidden>Exibir em
              <select aria-controls="chart-bars" data-chart-unit>
                <option value="percentual">Porcentagem</option>
                <option value="pessoas">Número de pessoas</option>
              </select>
            </label>
            <a href="data/pesquisa-bem-estar.csv" download>Baixar dados (CSV)</a>
          </div>
          <ul id="chart-bars" class="chart-bars" role="list">
${linhas}
          </ul>
          <p class="chart-note">Fonte: pesquisa própria, ${periodoExibido}. ${multiplasRespostas ? 'A pergunta permitia múltiplas respostas. ' : ''}Os resultados descrevem este grupo e não representam toda a população.</p>
          `;
const htmlAtualizado = substituirBloco(substituirBloco(html, 'amostra', amostra), 'grafico', chart);
const linhasCsv = dados.map(({ categoria, pessoas, localizado }) => [
  periodo, csvText(categoria), pessoas, participantes, localizado,
].join(';'));
const csvAtualizado = '\uFEFF' + ['periodo;categoria;pessoas;participantes;percentual', ...linhasCsv].join('\r\n') + '\r\n';

if (verify) {
  if (html !== htmlAtualizado || readFileSync(csv, 'utf8') !== csvAtualizado) {
    throw new Error('Arquivos da pesquisa desatualizados. Execute node scripts/atualizar-pesquisa.mjs.');
  }
  console.log(`${dados.length} categorias verificadas para ${participantes} participantes.`);
} else {
  writeFileSync(page, htmlAtualizado, 'utf8');
  writeFileSync(csv, csvAtualizado, 'utf8');
  console.log('Gráfico e CSV atualizados.');
}
