{
  const {css, fmt, canvas} = FL;
  const $ = id => document.getElementById(id);
  const inA = $('a'), inB = $('b'), inC = $('c'), inAx = $('axis');
  const R = 10; // janela de −10 a 10

  const st = canvas($('cv'), draw);
  const n = v => (Math.abs(v) < 1e-9 ? 0 : v);
  function calc(){
    const a = +inA.value, b = +inB.value, c = +inC.value;
    if(a === 0) return {a, b, c, line: true};
    const D = b * b - 4 * a * c, xv = -b / (2 * a), yv = -D / (4 * a);
    const roots = D > 0 ? [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].sort((p, q) => p - q) : D === 0 ? [xv] : [];
    return {a, b, c, D, xv, yv, roots};
  }

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const p = calc(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid'), green = css('--ok');
    ctx.clearRect(0, 0, W, H);
    const sx = W / (2 * R), sy = H / (2 * R);
    const X = x => (x + R) * sx, Y = y => H / 2 - y * sy;
    // grade
    ctx.lineWidth = 1; ctx.font = '11px Inter, sans-serif';
    for(let i = -R; i <= R; i++){
      ctx.strokeStyle = grid;
      ctx.beginPath(); ctx.moveTo(X(i), 0); ctx.lineTo(X(i), H); ctx.moveTo(0, Y(i)); ctx.lineTo(W, Y(i)); ctx.stroke();
      if(i && i % 2 === 0){ ctx.fillStyle = muted; ctx.textAlign = 'center'; ctx.fillText(i, X(i), Y(0) + 14); ctx.textAlign = 'right'; ctx.fillText(i, X(0) - 4, Y(i) + 4); }
    }
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.stroke();
    ctx.fillStyle = ink; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('x', W - 14, Y(0) - 6); ctx.fillText('y', X(0) + 6, 14);
    // eixo de simetria
    if(!p.line && inAx.checked){
      ctx.strokeStyle = muted; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(X(p.xv), 0); ctx.lineTo(X(p.xv), H); ctx.stroke(); ctx.setLineDash([]);
    }
    // curva
    const f = x => p.a * x * x + p.b * x + p.c;
    ctx.strokeStyle = blue; ctx.lineWidth = 3.5; ctx.beginPath();
    let on = false;
    for(let i = 0; i <= 600; i++){
      const x = -R + 2 * R * i / 600, y = f(x);
      if(Math.abs(y) > R * 3){ on = false; continue; }
      on ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); on = true;
    }
    ctx.stroke();
    const dot = (x, y, col, txt, dy = -12) => {
      if(Math.abs(x) > R || Math.abs(y) > R) return;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(x), Y(y), 7, 0, Math.PI * 2); ctx.fill();
      ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(txt, X(x), Y(y) + dy);
    };
    dot(0, p.c, green, 'c = ' + p.c, p.c >= 0 ? -12 : 22);
    if(!p.line){
      p.roots.forEach(r => dot(r, 0, red, 'x = ' + fmt(n(r), Number.isInteger(r) ? 0 : 2), p.a > 0 ? 22 : -12));
      dot(p.xv, p.yv, ink, 'V(' + fmt(n(p.xv), Number.isInteger(p.xv) ? 0 : 2) + '; ' + fmt(n(p.yv), Number.isInteger(p.yv) ? 0 : 2) + ')', p.a > 0 ? 24 : -14);
    }
    ctx.fillStyle = ink; ctx.font = '600 15px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('f(x) = ' + fmt(p.a, p.a % 1 ? 1 : 0) + 'x² ' + (p.b < 0 ? '− ' : '+ ') + Math.abs(p.b) + 'x ' + (p.c < 0 ? '− ' : '+ ') + Math.abs(p.c), 12, 22);
  }

  function readouts(){
    const p = calc();
    $('o_a').textContent = fmt(p.a, p.a % 1 ? 1 : 0);
    $('o_b').textContent = p.b; $('o_c').textContent = p.c;
    if(p.line){
      ['rD', 'rR', 'rV', 'rC'].forEach(id => $(id).textContent = '—');
      $('rC').textContent = 'reta';
      $('tip').textContent = 'Com a = 0 não há termo x²: o gráfico vira uma reta (função do 1º grau).';
    } else {
      const f2 = v => fmt(n(v), Number.isInteger(v) ? 0 : 2);
      $('rD').textContent = fmt(p.D, Number.isInteger(p.D) ? 0 : 2);
      $('rR').textContent = p.roots.length ? p.roots.map(f2).join(' e ') : 'não tem';
      $('rV').textContent = '(' + f2(p.xv) + '; ' + f2(p.yv) + ')';
      $('rC').textContent = p.a > 0 ? 'para cima' : 'para baixo';
      $('tip').textContent = (p.D > 0 ? 'Δ > 0: a parábola corta o eixo x em dois pontos.' : p.D === 0 ? 'Δ = 0: a parábola só toca o eixo x, no vértice.' : 'Δ < 0: a parábola não toca o eixo x, então não há raízes reais.')
        + ' O vértice é ' + (p.a > 0 ? 'o ponto mínimo.' : 'o ponto máximo.');
    }
    draw();
  }
  [inA, inB, inC, inAx].forEach(el => el.addEventListener('input', readouts));
  readouts();

  const QS = [
    {st: "Quais são as raízes da equação x² − 5x + 6 = 0?",
     o: ["−2 e −3", "1 e 6", "2 e 3", "−1 e 6", "Não tem raízes reais"], c: 2, sim: [1, -5, 6],
     s: ["Δ = (−5)² − 4 · 1 · 6 = 25 − 24 = 1.", "x = (5 ± 1) / 2, então x = 3 ou x = 2.", "Atalho: dois números com soma 5 e produto 6 são 2 e 3."]},
    {st: "Qual é o vértice da parábola y = x² − 4x + 3?",
     o: ["(−2; 15)", "(2; −1)", "(2; 1)", "(4; 3)", "(1; 0)"], c: 1, sim: [1, -4, 3],
     s: ["x_v = −b / 2a = 4 / 2 = 2.", "y_v = 2² − 4 · 2 + 3 = 4 − 8 + 3 = −1.", "Vértice: (2; −1). Como a > 0, é o ponto mínimo."]},
    {st: "Se o discriminante (Δ) de uma equação do 2º grau é negativo, então a equação:",
     o: ["tem duas raízes reais iguais.", "tem duas raízes reais diferentes.", "não tem raízes reais.", "tem uma raiz positiva e outra negativa.", "tem infinitas raízes."], c: 2, sim: [1, 0, 4],
     s: ["Na fórmula de Bhaskara aparece √Δ.", "Não existe raiz quadrada real de número negativo.", "Então não há raízes reais: a parábola não toca o eixo x."]},
    {st: "O lucro de uma pequena empresa, em reais, é dado por L(x) = −x² + 40x − 300, em que x é o número de peças vendidas. Qual é o lucro máximo?",
     o: ["R$ 20", "R$ 100", "R$ 300", "R$ 400", "R$ 1100"], c: 1,
     s: ["Como a < 0, a parábola abre para baixo e o vértice é o máximo.", "x_v = −40 / (2 · (−1)) = 20 peças.", "L(20) = −400 + 800 − 300 = R$ 100."]},
    {st: "A altura de uma bola chutada para cima é h(t) = −5t² + 20t, com h em metros e t em segundos. Qual é a altura máxima?",
     o: ["4 m", "10 m", "15 m", "20 m", "40 m"], c: 3,
     s: ["O máximo está no vértice: t_v = −20 / (2 · (−5)) = 2 s.", "h(2) = −5 · 4 + 20 · 2 = −20 + 40 = 20 m."]},
    {st: "Na função f(x) = −2x² + 3x + 1, a parábola tem concavidade:",
     o: ["para cima, porque c = 1 é positivo.", "para baixo, porque a = −2 é negativo.", "para cima, porque b = 3 é positivo.", "para baixo, porque Δ é positivo.", "indefinida."], c: 1, sim: [-2, 3, 1],
     s: ["Quem decide a concavidade é só o coeficiente a (o que multiplica x²).", "a = −2 < 0, então a parábola abre para baixo."]}
  ];
  FL.quiz('fisicalab-funcao', QS, q => { inA.value = q[0]; inB.value = q[1]; inC.value = q[2]; readouts(); });
}
