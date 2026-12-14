{
  const {steps, num, out} = FL;
  const $ = id => document.getElementById(id);
  const T = $('tipo'), A1 = $('a1'), B1 = $('b1'), A2 = $('a2');
  const r = x => num(Math.round(x * 100) / 100);

  function update(){
    out(A1, B1, A2);
    const dir = T.value === 'dir', a1 = +A1.value, b1 = +B1.value, a2 = +A2.value;
    let x, L;
    if(dir){
      x = b1 * a2 / a1;
      L = [['A        B', 'Monte a tabela com as duas situações.'],
           [num(a1) + '   →   ' + num(b1), 'Situação 1.'],
           [num(a2) + '   →   x', 'Situação 2.'],
           [num(a1) + ' / ' + num(a2) + ' = ' + num(b1) + ' / x', 'Diretas: as razões são iguais.'],
           [num(a1) + ' · x = ' + num(b1) + ' · ' + num(a2), 'Multiplique cruzado.'],
           ['x = ' + num(b1 * a2) + ' / ' + num(a1) + ' = ' + r(x), 'Resultado.']];
      $('rK').textContent = 'B/A = ' + r(b1 / a1);
      $('rM').textContent = num(a1) + '/' + num(a2) + ' = ' + num(b1) + '/x';
    } else {
      x = a1 * b1 / a2;
      L = [['A        B', 'Monte a tabela com as duas situações.'],
           [num(a1) + '   →   ' + num(b1), 'Situação 1.'],
           [num(a2) + '   →   x', 'Situação 2.'],
           [num(a1) + ' · ' + num(b1) + ' = ' + num(a2) + ' · x', 'Inversas: o produto é constante (multiplique em linha).'],
           ['x = ' + num(a1 * b1) + ' / ' + num(a2) + ' = ' + r(x), 'Resultado.']];
      $('rK').textContent = 'A · B = ' + num(a1 * b1);
      $('rM').textContent = num(a1) + '·' + num(b1) + ' = ' + num(a2) + '·x';
    }
    steps(L);
    $('rT').textContent = dir ? 'direta' : 'inversa';
    $('rX').textContent = 'x = ' + r(x);
    $('tip').textContent = dir
      ? 'A grandeza A foi multiplicada por ' + r(a2 / a1) + ', e B também: ' + num(b1) + ' · ' + r(a2 / a1) + ' = ' + r(x) + '.'
      : 'A grandeza A foi multiplicada por ' + r(a2 / a1) + ', e B foi dividida pelo mesmo número: ' + num(b1) + ' ÷ ' + r(a2 / a1) + ' = ' + r(x) + '.';
  }
  [T, A1, B1, A2].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-r3', [
    {st: "Se 3 kg de arroz custam R$ 12, quanto custam 5 kg?", o: ["R$ 15", "R$ 18", "R$ 20", "R$ 24", "R$ 36"], c: 2, sim: ['dir', 3, 12, 5],
     s: ["Mais quilos, mais caro: direta.", "3/5 = 12/x → 3x = 60.", "x = R$ 20."]},
    {st: "4 pedreiros constroem um muro em 12 dias. Em quantos dias 6 pedreiros, no mesmo ritmo, constroem o mesmo muro?", o: ["6", "8", "10", "16", "18"], c: 1, sim: ['inv', 4, 12, 6],
     s: ["Mais pedreiros, menos dias: inversa.", "4 · 12 = 6 · x → 48 = 6x.", "x = 8 dias."]},
    {st: "Uma receita usa 2 xícaras de farinha para servir 8 pessoas. Quantas xícaras são necessárias para 20 pessoas?", o: ["4", "5", "6", "8", "10"], c: 1, sim: ['dir', 8, 2, 20],
     s: ["Mais pessoas, mais farinha: direta.", "8/20 = 2/x → 8x = 40.", "x = 5 xícaras."]},
    {st: "Um carro a 80 km/h faz um percurso em 3 horas. Quanto tempo levaria a 120 km/h?", o: ["1,5 h", "2 h", "2,5 h", "4 h", "4,5 h"], c: 1, sim: ['inv', 80, 3, 120],
     s: ["Mais velocidade, menos tempo: inversa.", "80 · 3 = 120 · x → 240 = 120x.", "x = 2 horas."]},
    {st: "Num mapa com escala 1 : 100 000, a distância entre duas cidades é de 5 cm. Qual é a distância real?", o: ["500 m", "5 km", "50 km", "500 km", "5000 km"], c: 1,
     s: ["Cada 1 cm no mapa vale 100 000 cm reais.", "5 cm valem 500 000 cm.", "500 000 cm = 5000 m = 5 km."]}
  ], q => { T.value = q[0]; A1.value = q[1]; B1.value = q[2]; A2.value = q[3]; update(); });
}
