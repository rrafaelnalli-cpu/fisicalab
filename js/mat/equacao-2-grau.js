{
  const {steps, num, sig, out} = FL;
  const $ = id => document.getElementById(id);
  const A = $('a'), B = $('b'), C = $('c');
  const r2 = x => Math.round(x * 100) / 100;

  function update(){
    out(A, B, C);
    const a = +A.value, b = +B.value, c = +C.value;
    const eq = (a === 1 ? '' : a === -1 ? '−' : num(a)) + 'x² ' + (b ? sig(b) + 'x ' : '') + (c ? sig(c) + ' ' : '') + '= 0';
    $('rEq').textContent = eq;
    if(a === 0){
      steps([[eq, 'Com a = 0 não há x²: vira uma equação do 1º grau.'], ['Escolha a diferente de zero', '']]);
      ['rD', 'rX', 'rSP'].forEach(id => $(id).textContent = '—'); return;
    }
    const D = b * b - 4 * a * c;
    const L = [[eq, 'a = ' + num(a) + ', b = ' + num(b) + ', c = ' + num(c) + '.'],
      ['Δ = (' + num(b) + ')² − 4 · (' + num(a) + ') · (' + num(c) + ')', 'Fórmula do discriminante: Δ = b² − 4ac.'],
      ['Δ = ' + num(b * b) + ' ' + sig(-4 * a * c) + ' = ' + num(D), D > 0 ? 'Δ positivo: duas raízes reais diferentes.' : D === 0 ? 'Δ zero: duas raízes iguais.' : 'Δ negativo: não existe raiz quadrada real.']];
    let roots = [];
    if(D >= 0){
      const s = Math.sqrt(D), exact = Number.isInteger(s);
      L.push(['x = (' + num(-b) + ' ± ' + (exact ? num(s) : '√' + num(D)) + ') / ' + num(2 * a), 'Bhaskara: x = (−b ± √Δ) / 2a.']);
      roots = [(-b + s) / (2 * a), (-b - s) / (2 * a)].map(r2).sort((p, q) => p - q);
      if(D > 0) L.push(['x₁ = ' + num(roots[0]) + '   e   x₂ = ' + num(roots[1]), 'As duas raízes' + (exact ? '.' : ' (aproximadas).')]);
      else L.push(['x = ' + num(roots[0]), 'Raiz dupla: a parábola só toca o eixo x.']);
    } else {
      L.push(['Não há raízes reais', 'Em ℝ, a raiz de número negativo não existe.']);
    }
    steps(L);
    $('rD').textContent = num(D);
    $('rX').textContent = D > 0 ? num(roots[0]) + ' e ' + num(roots[1]) : D === 0 ? num(roots[0]) : 'não tem';
    $('rSP').textContent = num(r2(-b / a)) + ' · ' + num(r2(c / a));
    $('tip').textContent = D >= 0 ? 'Confira com soma e produto: as raízes somam −b/a = ' + num(r2(-b / a)) + ' e multiplicam c/a = ' + num(r2(c / a)) + '.'
      : 'Sem raízes reais, a parábola não encosta no eixo x.';
  }
  [A, B, C].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-eq2', [
    {st: "Quais são as soluções de x² − 9 = 0?", o: ["só 3", "só −3", "3 e −3", "9 e −9", "não tem solução real"], c: 2, sim: [1, 0, -9],
     s: ["x² = 9.", "Os números que ao quadrado dão 9 são 3 e −3."]},
    {st: "A equação x² − 6x + 9 = 0 tem:", o: ["duas raízes diferentes: 3 e −3", "uma raiz dupla: 3", "uma raiz dupla: −3", "raízes 1 e 9", "nenhuma raiz real"], c: 1, sim: [1, -6, 9],
     s: ["Δ = 36 − 36 = 0, então as raízes são iguais.", "x = 6 / 2 = 3.", "Repare que x² − 6x + 9 = (x − 3)²."]},
    {st: "Quais são as raízes de x² + x − 12 = 0?", o: ["−3 e 4", "3 e −4", "2 e −6", "−2 e 6", "1 e −12"], c: 1, sim: [1, 1, -12],
     s: ["Procure dois números com soma −1 e produto −12.", "3 + (−4) = −1 e 3 · (−4) = −12.", "Raízes: 3 e −4."]},
    {st: "Um terreno retangular tem comprimento 3 m maior que a largura e área de 40 m². Qual é a largura?", o: ["4 m", "5 m", "8 m", "10 m", "13 m"], c: 1, sim: [1, 3, -20],
     s: ["Largura x, comprimento x + 3: x(x + 3) = 40.", "x² + 3x − 40 = 0. Soma −3 e produto −40: raízes 5 e −8.", "Medida não pode ser negativa: largura = 5 m."]},
    {st: "Resolva x² − 3x = 0.", o: ["só 3", "só 0", "0 e 3", "0 e −3", "3 e −3"], c: 2, sim: [1, -3, 0],
     s: ["Coloque x em evidência: x(x − 3) = 0.", "Um produto é zero quando um dos fatores é zero: x = 0 ou x − 3 = 0.", "Raízes: 0 e 3."]}
  ], q => { A.value = q[0]; B.value = q[1]; C.value = q[2]; update(); });
}
