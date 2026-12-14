{
  const {steps, frac, num, sig, out} = FL;
  const $ = id => document.getElementById(id);
  const A = $('a'), B = $('b'), C = $('c');

  function update(){
    out(A, B, C);
    const a = +A.value, b = +B.value, c = +C.value;
    const eq = num(a) + 'x ' + sig(b) + ' = ' + num(c);
    $('rEq').textContent = eq;
    if(a === 0){
      steps([[eq, 'Com a = 0 não sobra x nenhum.'], [b === c ? 'Verdadeiro para qualquer x' : 'Nenhum x resolve', b === c ? 'Os dois lados já são iguais.' : num(b) + ' nunca será igual a ' + num(c) + '.']]);
      ['rX', 'rChk', 'rT'].forEach(id => $(id).textContent = '—');
      return;
    }
    const r = c - b, x = r / a, xs = frac(r, a);
    const L = [[eq, 'Equação inicial.']];
    if(b !== 0) L.push([num(a) + 'x = ' + num(c) + ' ' + (b > 0 ? '− ' : '+ ') + num(Math.abs(b)), (b > 0 ? 'Subtraímos ' : 'Somamos ') + num(Math.abs(b)) + ' dos dois lados para tirar o ' + num(b) + ' da esquerda.']);
    L.push([num(a) + 'x = ' + num(r), 'Fazemos a conta do lado direito.']);
    if(a !== 1) L.push(['x = ' + num(r) + ' / ' + (a < 0 ? '(' + num(a) + ')' : num(a)), 'Dividimos os dois lados por ' + num(a) + ' para deixar o x sozinho.']);
    L.push(['x = ' + xs + (Number.isInteger(x) ? '' : '  ≈ ' + num(x)), 'Solução.']);
    steps(L);
    $('rX').textContent = 'x = ' + xs;
    $('rChk').textContent = num(a) + '·(' + xs + ') ' + sig(b) + ' = ' + num(a * x + b);
    $('rT').textContent = Number.isInteger(x) ? (x >= 0 ? 'natural' : 'inteiro negativo') : 'racional (fração)';
    $('tip').textContent = 'Conferindo: troque x por ' + xs + ' na equação e o lado esquerdo dá ' + num(a * x + b) + ', igual ao lado direito.';
  }
  [A, B, C].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-eq1', [
    {st: "Qual é o valor de x na equação 2x + 7 = 19?", o: ["3", "6", "12", "13", "26"], c: 1, sim: [2, 7, 19],
     s: ["2x = 19 − 7 = 12.", "x = 12 / 2 = 6."]},
    {st: "Resolva 5(x − 2) = 3x + 4.", o: ["1", "3", "5", "7", "14"], c: 3,
     s: ["Distributiva: 5x − 10 = 3x + 4.", "Junte os x de um lado: 5x − 3x = 4 + 10, então 2x = 14.", "x = 7."]},
    {st: "João tem o triplo da idade do filho, e a soma das idades dos dois é 48 anos. Quantos anos tem o filho?", o: ["10", "12", "16", "24", "36"], c: 1,
     s: ["Chame a idade do filho de x. João tem 3x.", "x + 3x = 48, então 4x = 48.", "x = 12 anos (João tem 36)."]},
    {st: "Uma corrida de táxi custa R$ 5,00 de bandeirada mais R$ 2,50 por quilômetro. Se uma pessoa pagou R$ 30,00, quantos quilômetros ela andou?", o: ["6 km", "8 km", "10 km", "12 km", "14 km"], c: 2,
     s: ["Preço = 5 + 2,5x, em que x é a distância em km.", "5 + 2,5x = 30, então 2,5x = 25.", "x = 10 km."]},
    {st: "Qual é a solução de x/3 + x/2 = 10?", o: ["5", "6", "10", "12", "60"], c: 3,
     s: ["Multiplique tudo pelo mmc de 3 e 2, que é 6: 2x + 3x = 60.", "5x = 60, então x = 12."]}
  ], q => { A.value = q[0]; B.value = q[1]; C.value = q[2]; update(); });
}
