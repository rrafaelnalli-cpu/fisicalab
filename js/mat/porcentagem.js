{
  const {steps, num, out} = FL;
  const $ = id => document.getElementById(id);
  const M = $('mode'), Pc = $('p'), V = $('v');
  const brl = x => 'R$ ' + x.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const dec = x => num(Math.round(x * 10000) / 10000, 4);

  function update(){
    out(Pc, V);
    const m = M.value, p = +Pc.value, v = +V.value, d = p / 100;
    let L, fator, res, conta;
    if(m === 'de'){
      fator = d; res = v * d; conta = p + '% de ' + brl(v);
      L = [[p + '% = ' + p + ' / 100 = ' + dec(d), 'Transforme a porcentagem em número decimal.'],
           [dec(d) + ' · ' + num(v), '"De" significa multiplicar.'],
           ['= ' + brl(res), 'Resultado.']];
    } else if(m === 'aum'){
      fator = 1 + d; res = v * fator; conta = brl(v) + ' + ' + p + '%';
      L = [['fator = 1 + ' + dec(d) + ' = ' + dec(fator), 'Aumento: 100% do valor mais ' + p + '%.'],
           [num(v) + ' · ' + dec(fator), 'Multiplique o valor pelo fator.'],
           ['= ' + brl(res), 'Novo valor (aumento de ' + brl(res - v) + ').']];
    } else if(m === 'desc'){
      fator = 1 - d; res = v * fator; conta = brl(v) + ' − ' + p + '%';
      L = [['fator = 1 − ' + dec(d) + ' = ' + dec(fator), 'Desconto: sobra ' + (100 - p) + '% do valor.'],
           [num(v) + ' · ' + dec(fator), 'Multiplique o valor pelo fator.'],
           ['= ' + brl(res), 'Valor com desconto (economia de ' + brl(v - res) + ').']];
    } else {
      fator = (1 + d) * (1 - d); res = v * fator; conta = '+' + p + '% e depois −' + p + '%';
      L = [['(1 + ' + dec(d) + ') · (1 − ' + dec(d) + ')', 'Aumentos e descontos seguidos: multiplique os fatores.'],
           [dec(1 + d) + ' · ' + dec(1 - d) + ' = ' + dec(fator), 'Fator final, menor que 1!'],
           [num(v) + ' · ' + dec(fator) + ' = ' + brl(res), 'O valor final fica ' + num(Math.round((1 - fator) * 10000) / 100) + '% menor que o inicial, e não igual.']];
    }
    steps(L);
    $('rIn').textContent = conta;
    $('rF').textContent = '× ' + dec(fator);
    $('rR').textContent = brl(res);
    const varp = m === 'de' ? null : (res - v) / v * 100;
    $('rV').textContent = varp == null ? '—' : (varp >= 0 ? '+' : '−') + num(Math.round(Math.abs(varp) * 100) / 100) + '%';
  }
  [M, Pc, V].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-porc', [
    {st: "Quanto é 15% de 80?", o: ["8", "10", "12", "15", "65"], c: 2, sim: ['de', 15, 80],
     s: ["15% = 0,15.", "0,15 · 80 = 12."]},
    {st: "Um produto de R$ 200 está com 25% de desconto. Qual é o preço final?", o: ["R$ 50", "R$ 125", "R$ 150", "R$ 175", "R$ 250"], c: 2, sim: ['desc', 25, 200],
     s: ["Desconto de 25%: sobra 75%, fator 0,75.", "200 · 0,75 = R$ 150."]},
    {st: "Um preço sobe 10% e, no mês seguinte, cai 10%. Em relação ao preço original, o preço final é:", o: ["igual.", "1% maior.", "1% menor.", "10% menor.", "20% menor."], c: 2, sim: ['suc', 10, 100],
     s: ["Fatores: 1,10 e 0,90.", "1,10 · 0,90 = 0,99.", "O preço final é 99% do original: 1% menor."]},
    {st: "O salário de uma pessoa passou de R$ 2000 para R$ 2300. Qual foi o aumento percentual?", o: ["3%", "13%", "15%", "23%", "30%"], c: 2,
     s: ["Aumento em reais: 2300 − 2000 = 300.", "Variação: 300 / 2000 = 0,15.", "0,15 = 15%."]},
    {st: "Para aplicar um aumento de 30% a um valor, basta multiplicá-lo por:", o: ["0,3", "0,7", "1,03", "1,3", "30"], c: 3, sim: ['aum', 30, 100],
     s: ["O valor novo é 100% + 30% = 130% do antigo.", "130% = 1,3."]}
  ], q => { M.value = q[0]; Pc.value = q[1]; V.value = q[2]; update(); });
}
