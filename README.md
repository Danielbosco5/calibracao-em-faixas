# Calibração em Faixas

Confira se as probabilidades previstas combinam com a frequência de eventos observados.

[**Abrir demonstração**](https://danielbosco5.github.io/calibracao-em-faixas/) · [Ver dados fictícios](exemplo.json) · [Ver algoritmo](analise.js)

## Experimente

Escolha de 2 a 20 faixas e preencha pares de probabilidade prevista e evento observado, zero ou um. Use **Analisar** para recalcular e **Baixar resultado** para salvar o relatório completo em JSON.

### Resultado do exemplo

Indicador | Valor
---|---:
ECE | 11,18%
Brier | 0.16459
Amostras | 11

## Como funciona

Cada intervalo inclui seu limite inferior. O último também inclui 1. Faixas vazias são omitidas. O erro de calibração esperado (ECE) depende do número de faixas. A coluna de viés mostra a probabilidade média menos a taxa observada. Um sinal positivo indica superestimação.

ECE é o erro absoluto médio ponderado por faixa. O Brier mede o erro quadrático das probabilidades individuais.

## Executar localmente

Baixe o repositório e abra `index.html` no navegador. A página lê arquivos JSON de até 2 MB e exibe até 150 linhas na tabela. O cálculo roda no seu dispositivo, sem chaves de API ou dependências externas.

Para rodar os testes e reproduzir o exemplo pelo terminal, use Node.js 20 ou superior.

```sh
node --test teste.cjs
node -e "console.table(require('./analise.js')(require('./exemplo.json')).linhas)"
```

[Outros projetos de IA de Daniel Bosco](https://github.com/Danielbosco5#ferramentas-de-ia)
