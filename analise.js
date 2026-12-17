'use strict';

function exigir(condicao, mensagem) {
  if (!condicao) throw Error(mensagem);
}

function lista(valor, nome, limite = 1000) {
  exigir(Array.isArray(valor) && valor.length > 0 && valor.length <= limite,
    nome + ' deve ter de 1 a ' + limite + ' itens.');
  return valor;
}

function porcentagem(valor) {
  return (100 * valor).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
}

function arredondar(valor) {
  return Number(valor.toFixed(5));
}

function analisar({faixas, amostras}) {
  exigir(Number.isInteger(faixas) && faixas >= 2 && faixas <= 20,'Use de 2 a 20 faixas.');
  const grupos = Array.from({length:faixas},() => ({n:0,soma:0,positivos:0}));
  let brier = 0;
  for (const par of lista(amostras,'Amostras',50000)) {
    exigir(Array.isArray(par) && par.length === 2,'Use pares de probabilidade e evento.');
    const [p,y] = par;
    exigir(Number.isFinite(p) && p >= 0 && p <= 1 && [0,1].includes(y),'Probabilidade ou evento inválido.');
    const grupo = grupos[Math.min(Math.floor(p * faixas), faixas - 1)];
    grupo.n++;
    grupo.soma += p;
    grupo.positivos += y;
    brier += (p - y) ** 2;
  }
  const barras = [];
  const linhas = [];
  let ece = 0;
  grupos.forEach(({n,soma,positivos},i) => {
    if (!n) return;
    const nome = porcentagem(i / faixas) + ' a ' + porcentagem((i + 1) / faixas);
    const vies = (soma - positivos) / n;
    ece += n * Math.abs(vies);
    barras.push([nome,Math.abs(vies),porcentagem(Math.abs(vies))]);
    linhas.push([nome,n,porcentagem(soma / n),porcentagem(positivos / n),porcentagem(vies)]);
  });
  return {
    indicadores:[['ECE',porcentagem(ece / amostras.length)],['Brier',arredondar(brier / amostras.length)],['Amostras',amostras.length]],
    barras,colunas:['Faixa','Itens','Previsão','Observado','Viés'],linhas
  };
}

if (typeof module !== 'undefined') module.exports = analisar;
