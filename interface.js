'use strict';

const selecionar = seletor => document.querySelector(seletor);
const editor = selecionar('#data');
const baixar = selecionar('#download');
const arquivo = selecionar('#file');
const exemplo = {
  "faixas": 5,
  "amostras": [
    [
      0.1,
      0
    ],
    [
      0.11,
      0
    ],
    [
      0.3,
      1
    ],
    [
      0.31,
      0
    ],
    [
      0.41,
      1
    ],
    [
      0.58,
      0
    ],
    [
      0.63,
      0
    ],
    [
      0.72,
      1
    ],
    [
      0.81,
      1
    ],
    [
      0.92,
      1
    ],
    [
      1,
      1
    ]
  ]
};
let resultado;

function elemento(tag, texto, classe) {
  const item = document.createElement(tag);
  if (texto !== undefined) item.textContent = texto;
  if (classe) item.className = classe;
  return item;
}

function renderizar({ indicadores, barras, colunas, linhas }) {
  const cartoes = indicadores.map(([rotulo, valor]) => {
    const item = elemento('article', rotulo);
    item.append(elemento('strong', valor));
    return item;
  });
  selecionar('#metrics').replaceChildren(...cartoes);
  const maximo = Math.max(0.000001, ...barras.map(([, valor]) => valor));
  const grafico = barras.map(([rotulo, valor, formatado]) => {
    const linha = elemento('div', undefined, 'bar');
    const trilha = elemento('div', undefined, 'track');
    const faixa = elemento('div', undefined, 'fill');
    faixa.style.width = (100 * valor / maximo) + '%';
    trilha.append(faixa);
    linha.title = rotulo;
    linha.append(elemento('span', rotulo), trilha, elemento('b', formatado ?? valor));
    return linha;
  });
  selecionar('#chart').replaceChildren(...grafico);

  const tabela = selecionar('table');
  tabela.replaceChildren();
  const cabecalho = tabela.createTHead().insertRow();
  for (const coluna of colunas) cabecalho.append(elemento('th', coluna));
  const corpo = tabela.createTBody();
  for (const dados of linhas.slice(0, 150)) {
    const linha = corpo.insertRow();
    for (const valor of dados) linha.insertCell().textContent = valor;
  }
  selecionar('#status').textContent = linhas.length > 150 ? 'Prévia de 150 linhas' : 'Atualizado';
  baixar.disabled = false;
}

function pendente(mensagem = '') {
  selecionar('#error').textContent = mensagem;
  selecionar('#status').textContent = 'Resultado anterior';
  baixar.disabled = true;
}

function executar() {
  try {
    const dados = JSON.parse(editor.value);
    if (!dados || Array.isArray(dados) || typeof dados !== 'object') throw Error('Use um objeto JSON.');
    resultado = analisar(dados);
    renderizar(resultado);
    selecionar('#error').textContent = '';
  } catch (erro) {
    pendente(erro instanceof SyntaxError ? 'Confira a sintaxe do JSON. ' + erro.message : erro.message);
  }
}

function restaurar() {
  editor.value = JSON.stringify(exemplo, null, 2);
  executar();
}

arquivo.onchange = async () => {
  const selecionado = arquivo.files[0];
  if (!selecionado) return;
  arquivo.value = '';
  if (selecionado.size > 2000000) return pendente('Escolha um arquivo de até 2 MB.');
  try {
    editor.value = await selecionado.text();
    executar();
  } catch {
    pendente('Não foi possível ler o arquivo.');
  }
};

baixar.onclick = () => {
  const blob = new Blob([JSON.stringify(resultado, null, 2)], { type: 'application/json' });
  const link = elemento('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'calibracao-em-faixas-resultado.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

editor.oninput = () => pendente();
editor.onkeydown = evento => {
  if (evento.key === 'Enter' && (evento.ctrlKey || evento.metaKey)) {
    evento.preventDefault();
    executar();
  }
};
selecionar('#import').onclick = () => arquivo.click();
selecionar('#run').onclick = executar;
selecionar('#restore').onclick = restaurar;
restaurar();
