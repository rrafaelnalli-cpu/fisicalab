{
  const {css, canvas, out} = FL;
  const $ = id => document.getElementById(id);
  const Cin = $('C'), Iin = $('i'), Tin = $('t');
  const brl = x => 'R$ ' + x.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const st = canvas($('cv'), draw);
  const vals = () => { const C = +Cin.value, i = +Iin.value / 100, t = +Tin.value; return {C, i, t, Ms: C * (1 + i * t), Mc: C * Math.pow(1 + i, t)}; };

  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const p = vals(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid');
    ctx.clearRect(0, 0, W, H);
    const pl = 74, pr = 20, pt = 50, pb = 40;
    const ymax = p.Mc * 1.08, X = k => pl + k / p.t * (W - pl - pr), Y = v => H - pb - v / ymax * (H - pt - pb);
    // grade
    ctx.font = '12px Inter, sans-serif';
    for(let k = 0; k <= 4; k++){
      const v = ymax * k / 4; ctx.strokeStyle = grid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pl, Y(v)); ctx.lineTo(W - pr, Y(v)); ctx.stroke();
      ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.fillText('R$ ' + Math.round(v).toLocaleString('pt-BR'), pl - 6, Y(v) + 4);
    }
    const stepX = p.t <= 12 ? 1 : p.t <= 30 ? 5 : 10;
    for(let k = 0; k <= p.t; k += stepX){ ctx.fillStyle = muted; ctx.textAlign = 'center'; ctx.fillText(k, X(k), H - pb + 18); }
    ctx.fillText('meses', W - pr - 20, H - 6);
    // capital
    ctx.strokeStyle = muted; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(pl, Y(p.C)); ctx.lineTo(W - pr, Y(p.C)); ctx.stroke(); ctx.setLineDash([]);
    // curvas
    const curve = (f, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.beginPath(); for(let k = 0; k <= 100; k++){ const tt = p.t * k / 100; k ? ctx.lineTo(X(tt), Y(f(tt))) : ctx.moveTo(X(tt), Y(f(tt))); } ctx.stroke(); };
    curve(tt => p.C * (1 + p.i * tt), blue);
    curve(tt => p.C * Math.pow(1 + p.i, tt), red);
    ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'right';
    ctx.fillStyle = red; ctx.fillText('compostos: ' + brl(p.Mc), W - pr, Y(p.Mc) - 8);
    ctx.fillStyle = blue; ctx.fillText('simples: ' + brl(p.Ms), W - pr, Math.max(Y(p.Ms) + 18, Y(p.Mc) + 18));
    ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.fillText('Montante ao longo do tempo', pl, 24);
  }
  function update(){
    out(Cin, Iin, Tin);
    $('o_C').textContent = brl(+Cin.value);
    const p = vals();
    $('rS').textContent = brl(p.Ms);
    $('rC').textContent = brl(p.Mc);
    $('rJ').textContent = brl(p.Mc - p.C);
    $('rD').textContent = brl(p.Mc - p.Ms);
    $('tip').textContent = 'Simples: ' + brl(p.C) + ' · (1 + ' + (p.i).toLocaleString('pt-BR') + ' · ' + p.t + '). Compostos: ' + brl(p.C) + ' · ' + (1 + p.i).toLocaleString('pt-BR') + '^' + p.t + '.';
    draw();
  }
  [Cin, Iin, Tin].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-juros', [
    {st: "Um capital de R$ 1000 é aplicado a juros simples de 2% ao mês durante 5 meses. Qual é o montante?", o: ["R$ 1010", "R$ 1100", "R$ 1104,08", "R$ 1200", "R$ 2000"], c: 1, sim: [1000, 2, 5],
     s: ["J = C · i · t = 1000 · 0,02 · 5 = R$ 100.", "M = C + J = R$ 1100."]},
    {st: "R$ 1000 são aplicados a juros compostos de 10% ao mês. Qual é o montante após 2 meses?", o: ["R$ 1020", "R$ 1100", "R$ 1200", "R$ 1210", "R$ 1221"], c: 3, sim: [1000, 10, 2],
     s: ["M = C · (1 + i)^t = 1000 · 1,1².", "1,1² = 1,21.", "M = R$ 1210."]},
    {st: "Com o mesmo capital, a mesma taxa e um tempo longo, comparando juros simples e compostos é correto dizer que:", o: ["os simples rendem mais.", "rendem sempre a mesma coisa.", "os compostos crescem de forma exponencial e rendem mais.", "os compostos crescem de forma linear.", "os simples crescem de forma exponencial."], c: 2, sim: [1000, 5, 48],
     s: ["Nos simples, os juros de cada mês são sempre iguais: crescimento linear.", "Nos compostos, os juros entram no capital e passam a render juros: crescimento exponencial.", "Com o passar do tempo, os compostos ficam bem maiores."]},
    {st: "Quanto rende de juros, em 1 ano, uma aplicação de R$ 2000 a juros simples de 5% ao mês?", o: ["R$ 100", "R$ 120", "R$ 1000", "R$ 1200", "R$ 2400"], c: 3, sim: [2000, 5, 12],
     s: ["1 ano = 12 meses (taxa e tempo na mesma unidade).", "J = 2000 · 0,05 · 12 = R$ 1200."]},
    {st: "Um investimento rende 1% ao mês, a juros compostos. Qual é o rendimento total em 2 meses?", o: ["1%", "2%", "2,01%", "2,1%", "11%"], c: 2, sim: [1000, 1, 2],
     s: ["Fator de 2 meses: 1,01² = 1,0201.", "O capital fica multiplicado por 1,0201.", "Rendimento: 2,01% (um pouco mais que 2%, por causa dos juros sobre juros)."]}
  ], q => { Cin.value = q[0]; Iin.value = q[1]; Tin.value = q[2]; update(); });
}
