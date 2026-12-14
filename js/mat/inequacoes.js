{
  const {css, canvas, num, sig, out, frac} = FL;
  const $ = id => document.getElementById(id);
  const A = $('a'), B = $('b'), C = $('c'), OP = $('op');
  const SYM = {'>': '>', '>=': '≥', '<': '<', '<=': '≤'};
  const FLIP = {'>': '<', '>=': '<=', '<': '>', '<=': '>='};
  const st = canvas($('cv'), draw);

  function solve(){
    const a = +A.value, b = +B.value, c = +C.value, op = OP.value;
    if(a === 0) return {a, b, c, op, deg: true, all: eval1(b, op, c)};
    const k = (c - b) / a, op2 = a < 0 ? FLIP[op] : op;
    return {a, b, c, op, op2, k, ks: frac(c - b, a), flip: a < 0};
  }
  function eval1(l, op, r){ return op === '>' ? l > r : op === '>=' ? l >= r : op === '<' ? l < r : l <= r; }

  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const p = solve(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid');
    ctx.clearRect(0, 0, W, H);
    const R = 12, pad = 30, cy = H * .5, s = (W - 2 * pad) / (2 * R), X = x => W / 2 + x * s;
    // solução pintada
    if(!p.deg){
      const right = p.op2 === '>' || p.op2 === '>=';
      const kx = Math.max(-R, Math.min(R, p.k));
      ctx.fillStyle = blue; ctx.globalAlpha = .18;
      right ? ctx.fillRect(X(kx), cy - 26, W - pad - X(kx), 52) : ctx.fillRect(pad, cy - 26, X(kx) - pad, 52);
      ctx.globalAlpha = 1; ctx.strokeStyle = blue; ctx.lineWidth = 6;
      ctx.beginPath(); right ? (ctx.moveTo(X(kx), cy), ctx.lineTo(W - pad, cy)) : (ctx.moveTo(pad, cy), ctx.lineTo(X(kx), cy)); ctx.stroke();
    } else if(p.all){
      ctx.strokeStyle = blue; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(pad, cy); ctx.lineTo(W - pad, cy); ctx.stroke();
    }
    // reta numérica
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pad - 10, cy); ctx.lineTo(W - pad + 10, cy); ctx.stroke();
    ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
    for(let i = -R; i <= R; i++){
      ctx.strokeStyle = i ? muted : ink; ctx.lineWidth = i ? 1 : 2;
      ctx.beginPath(); ctx.moveTo(X(i), cy - (i % 2 ? 5 : 9)); ctx.lineTo(X(i), cy + (i % 2 ? 5 : 9)); ctx.stroke();
      if(i % 2 === 0){ ctx.fillStyle = muted; ctx.fillText(num(i), X(i), cy + 30); }
    }
    if(!p.deg && Math.abs(p.k) <= R){
      const closed = p.op2.length === 2;
      ctx.beginPath(); ctx.arc(X(p.k), cy, 9, 0, 7);
      ctx.fillStyle = closed ? red : css('--bg'); ctx.fill(); ctx.strokeStyle = red; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = red; ctx.font = '700 15px Inter, sans-serif'; ctx.fillText(p.ks, X(p.k), cy - 22);
    }
    ctx.fillStyle = ink; ctx.font = '600 16px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(p.deg ? (p.all ? 'Todos os números reais' : 'Nenhum número resolve') : 'x ' + SYM[p.op2] + ' ' + p.ks, 16, 30);
    ctx.fillStyle = muted; ctx.font = '13px Inter, sans-serif';
    ctx.fillText('bolinha ' + (p.deg ? '' : p.op2.length === 2 ? 'fechada: o número entra' : 'aberta: o número não entra'), 16, H - 18);
  }
  function update(){
    out(A, B, C);
    const p = solve();
    const ineq = num(p.a) + 'x ' + sig(p.b) + ' ' + SYM[p.op] + ' ' + num(p.c);
    $('rIn').textContent = ineq;
    if(p.deg){
      $('rS').textContent = p.all ? 'x ∈ ℝ' : 'vazio'; $('rInt').textContent = p.all ? ']−∞, +∞[' : '∅'; $('rInv').textContent = '—';
      $('tip').textContent = 'Com a = 0 o x some: sobra ' + num(p.b) + ' ' + SYM[p.op] + ' ' + num(p.c) + ', que é ' + (p.all ? 'sempre verdade.' : 'sempre falso.');
    } else {
      $('rS').textContent = 'x ' + SYM[p.op2] + ' ' + p.ks;
      const right = p.op2[0] === '>', closed = p.op2.length === 2;
      $('rInt').textContent = right ? (closed ? '[' : ']') + p.ks + ', +∞[' : ']−∞, ' + p.ks + (closed ? ']' : '[');
      $('rInv').textContent = p.flip ? 'sim (a < 0)' : 'não';
      $('tip').textContent = num(p.a) + 'x ' + SYM[p.op] + ' ' + num(p.c - p.b) + '  →  dividindo por ' + num(p.a) + (p.flip ? ', que é negativo, o sinal vira: ' : ': ') + 'x ' + SYM[p.op2] + ' ' + p.ks + '.';
    }
    draw();
  }
  [A, B, C, OP].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-ineq', [
    {st: "Qual é a solução da inequação 2x − 4 > 6?", o: ["x > 1", "x > 5", "x < 5", "x > 10", "x < 1"], c: 1, sim: [2, -4, '>', 6],
     s: ["Some 4 dos dois lados: 2x > 10.", "Divida por 2 (positivo, o sinal fica): x > 5."]},
    {st: "Resolva −3x + 6 ≤ 0.", o: ["x ≤ 2", "x ≥ 2", "x ≤ −2", "x ≥ −2", "x ≥ 6"], c: 1, sim: [-3, 6, '<=', 0],
     s: ["Subtraia 6: −3x ≤ −6.", "Divida por −3. Como é negativo, o sinal inverte: x ≥ 2."]},
    {st: "O plano A de uma academia custa R$ 20 de matrícula mais R$ 2 por aula; o plano B custa R$ 50 mais R$ 1 por aula. Para quantas aulas o plano A é mais barato?", o: ["Menos de 30 aulas", "Exatamente 30 aulas", "Mais de 30 aulas", "Menos de 70 aulas", "Nunca"], c: 0,
     s: ["Plano A mais barato: 20 + 2x < 50 + x.", "2x − x < 50 − 20, então x < 30.", "Com menos de 30 aulas, o plano A sai mais em conta."]},
    {st: "Quantos números inteiros satisfazem 1 < 2x − 1 ≤ 7?", o: ["2", "3", "4", "5", "6"], c: 1,
     s: ["Some 1 em todas as partes: 2 < 2x ≤ 8.", "Divida por 2: 1 < x ≤ 4.", "Inteiros: 2, 3 e 4. São 3 números."]},
    {st: "Qual é o conjunto solução de x² − 4 < 0?", o: ["x < 2", "x > 2", "−2 < x < 2", "x < −2 ou x > 2", "não tem solução"], c: 2,
     s: ["Raízes de x² − 4: x = −2 e x = 2.", "A parábola abre para cima (a = 1 > 0), então é negativa entre as raízes.", "Solução: −2 < x < 2."]}
  ], q => { A.value = q[0]; B.value = q[1]; OP.value = q[2]; C.value = q[3]; update(); });
}
