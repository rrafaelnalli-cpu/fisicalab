{
  const {css, canvas, num, sig, out} = FL;
  const $ = id => document.getElementById(id);
  const A = $('a'), B = $('b'), X0 = $('x0');
  const R = 10;
  const st = canvas($('cv'), draw);

  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const a = +A.value, b = +B.value, x0 = +X0.value;
    const ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid'), ok = css('--ok');
    ctx.clearRect(0, 0, W, H);
    const s = Math.min(W, H) / (2 * R), ox = W / 2, oy = H / 2;
    const X = x => ox + x * s, Y = y => oy - y * s;
    const xr = W / 2 / s, yr = H / 2 / s;
    ctx.lineWidth = 1; ctx.font = '11px Inter, sans-serif';
    for(let i = -Math.floor(xr); i <= xr; i++){ ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(X(i), 0); ctx.lineTo(X(i), H); ctx.stroke(); if(i && i % 2 === 0){ ctx.fillStyle = muted; ctx.textAlign = 'center'; ctx.fillText(i, X(i), oy + 14); } }
    for(let i = -Math.floor(yr); i <= yr; i++){ ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(0, Y(i)); ctx.lineTo(W, Y(i)); ctx.stroke(); if(i && i % 2 === 0){ ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.fillText(i, ox - 4, Y(i) + 4); } }
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke();
    // reta
    ctx.strokeStyle = blue; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(X(-xr), Y(a * -xr + b)); ctx.lineTo(X(xr), Y(a * xr + b)); ctx.stroke();
    // triângulo da inclinação a partir de (0, b)
    if(a !== 0){
      ctx.strokeStyle = red; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(X(0), Y(b)); ctx.lineTo(X(1), Y(b)); ctx.lineTo(X(1), Y(b + a)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = red; ctx.font = '600 12px Inter, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('sobe ' + num(a), X(1) + 6, Y(b + a / 2) + 4);
    }
    const dot = (x, y, col, t, dy) => { if(Math.abs(x) > xr || Math.abs(y) > yr) return; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(x), Y(y), 7, 0, 7); ctx.fill(); ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t, X(x), Y(y) + dy); };
    dot(0, b, ok, '(0; ' + num(b) + ')', -12);
    if(a !== 0) dot(-b / a, 0, red, 'zero: x = ' + num(Math.round(-b / a * 100) / 100), 22);
    const y0 = a * x0 + b;
    ctx.strokeStyle = ink; ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(x0), oy); ctx.lineTo(X(x0), Y(y0)); ctx.lineTo(ox, Y(y0)); ctx.stroke(); ctx.setLineDash([]);
    dot(x0, y0, ink, 'f(' + num(x0) + ') = ' + num(y0), -12);
  }
  function update(){
    out(A, B, X0);
    const a = +A.value, b = +B.value, x0 = +X0.value;
    $('rF').textContent = 'f(x) = ' + num(a) + 'x ' + sig(b);
    $('rZ').textContent = a === 0 ? (b === 0 ? 'todo x' : 'não tem') : 'x = ' + num(Math.round(-b / a * 100) / 100);
    $('rI').textContent = 'y = ' + num(b);
    $('rC').textContent = a > 0 ? 'crescente' : a < 0 ? 'decrescente' : 'constante';
    $('tip').textContent = 'f(' + num(x0) + ') = ' + num(a) + ' · ' + (x0 < 0 ? '(' + num(x0) + ')' : num(x0)) + ' ' + sig(b) + ' = ' + num(a * x0 + b) + '. A cada 1 que x anda, y muda ' + num(a) + '.';
    draw();
  }
  [A, B, X0].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-afim', [
    {st: "Dada f(x) = 2x + 3, qual é o valor de f(5)?", o: ["10", "11", "13", "16", "25"], c: 2, sim: [2, 3, 5],
     s: ["Troque x por 5: f(5) = 2 · 5 + 3.", "f(5) = 10 + 3 = 13."]},
    {st: "Qual é o zero da função f(x) = 3x − 12?", o: ["−4", "−3", "3", "4", "12"], c: 3, sim: [3, -12, 4],
     s: ["O zero é o x em que f(x) = 0: 3x − 12 = 0.", "3x = 12, então x = 4."]},
    {st: "Um plano de celular cobra R$ 30,00 fixos mais R$ 0,50 por minuto. Quanto paga quem usa 100 minutos no mês?", o: ["R$ 50", "R$ 80", "R$ 100", "R$ 130", "R$ 150"], c: 1,
     s: ["A conta é f(x) = 30 + 0,5x, com x em minutos.", "f(100) = 30 + 0,5 · 100 = 30 + 50 = R$ 80."]},
    {st: "Uma reta passa pelos pontos (0, 2) e (2, 6). Qual função ela representa?", o: ["f(x) = x + 2", "f(x) = 2x + 2", "f(x) = 3x", "f(x) = 2x + 6", "f(x) = 4x + 2"], c: 1, sim: [2, 2, 2],
     s: ["a = (6 − 2) / (2 − 0) = 4 / 2 = 2.", "Como passa por (0, 2), b = 2.", "f(x) = 2x + 2."]},
    {st: "Na função f(x) = −4x + 7, é correto afirmar que ela é:", o: ["crescente, porque 7 é positivo.", "decrescente, porque a = −4 é negativo.", "constante.", "crescente, porque −4 < 7.", "decrescente, porque 7 > 4."], c: 1, sim: [-4, 7, 1],
     s: ["Quem decide se a reta sobe ou desce é o coeficiente a.", "a = −4 < 0: a cada passo em x, y diminui 4. A função é decrescente."]}
  ], q => { A.value = q[0]; B.value = q[1]; X0.value = q[2]; update(); });
}
