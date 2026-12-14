{
  const {css, canvas, num} = FL;
  const $ = id => document.getElementById(id);
  const IN = $('dados');
  const st = canvas($('cv'), draw);
  const r2 = x => num(Math.round(x * 100) / 100);

  function parse(){
    return IN.value.split(/[;,\s]+/).map(s => s.replace(',', '.')).filter(Boolean).map(Number).filter(x => isFinite(x)).slice(0, 40);
  }
  function stats(d){
    if(!d.length) return null;
    const s = [...d].sort((a, b) => a - b), n = s.length;
    const mean = s.reduce((a, b) => a + b, 0) / n;
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    const freq = {}; s.forEach(x => freq[x] = (freq[x] || 0) + 1);
    const mx = Math.max(...Object.values(freq));
    const modes = mx > 1 ? Object.keys(freq).filter(k => freq[k] === mx).map(Number) : [];
    const sd = Math.sqrt(s.reduce((a, x) => a + (x - mean) ** 2, 0) / n);
    return {s, n, mean, med, modes, sd, amp: s[n - 1] - s[0], freq};
  }

  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const S = stats(parse()), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid'), ok = css('--ok');
    ctx.clearRect(0, 0, W, H);
    if(!S){ ctx.fillStyle = muted; ctx.font = '15px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Digite alguns números ao lado', W / 2, H / 2); return; }
    const pad = 44, lo = S.s[0], hi = S.s[S.n - 1], span = hi - lo || 1;
    const X = x => pad + (x - lo) / span * (W - 2 * pad), base = H - 60;
    // eixo
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(pad - 20, base); ctx.lineTo(W - pad + 20, base); ctx.stroke();
    // pontos empilhados (gráfico de pontos)
    const seen = {}, r = Math.max(6, Math.min(14, (W - 2 * pad) / (S.n * 2.2)));
    S.s.forEach(x => {
      seen[x] = (seen[x] || 0) + 1;
      ctx.fillStyle = S.modes.includes(x) ? ok : blue;
      ctx.beginPath(); ctx.arc(X(x), base - r - (seen[x] - 1) * (2 * r + 2), r, 0, 7); ctx.fill();
    });
    ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
    Object.keys(S.freq).forEach(k => ctx.fillText(num(+k), X(+k), base + 18));
    // média e mediana
    const line = (x, col, txt, y) => {
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(X(x), 30); ctx.lineTo(X(x), base); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.font = '600 13px Inter, sans-serif'; ctx.fillText(txt, Math.min(W - 60, Math.max(60, X(x))), y);
    };
    line(S.mean, red, 'média = ' + r2(S.mean), 22);
    line(S.med, ink, 'mediana = ' + r2(S.med), base + 40);
  }
  function update(){
    const S = stats(parse());
    if(!S){ ['rMe', 'rMd', 'rMo', 'rDp'].forEach(id => $(id).textContent = '—'); draw(); return; }
    $('rMe').textContent = r2(S.mean);
    $('rMd').textContent = r2(S.med);
    $('rMo').textContent = S.modes.length ? S.modes.map(num).join(' e ') : 'não tem';
    $('rDp').textContent = r2(S.sd);
    $('tip').textContent = 'Em ordem: ' + S.s.map(num).join(', ') + '. São ' + S.n + ' valores, soma ' + r2(S.s.reduce((a, b) => a + b, 0)) + ' e amplitude ' + r2(S.amp) + '.'
      + (Math.abs(S.mean - S.med) > S.sd * .5 ? ' A média está longe da mediana: há valores extremos puxando a média.' : '');
    draw();
  }
  IN.addEventListener('input', update);
  document.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => { IN.value = b.dataset.ex; update(); }));
  update();

  FL.quiz('fisicalab-mat-estat', [
    {st: "As notas de um aluno foram 6, 7, 8, 9 e 10. Qual é a média?", o: ["7", "7,5", "8", "8,5", "9"], c: 2, sim: '6, 7, 8, 9, 10',
     s: ["Soma: 6 + 7 + 8 + 9 + 10 = 40.", "Média = 40 / 5 = 8."]},
    {st: "Qual é a mediana do conjunto 3, 9, 1, 7, 5, 11?", o: ["5", "6", "7", "8", "36"], c: 1, sim: '3, 9, 1, 7, 5, 11',
     s: ["Em ordem: 1, 3, 5, 7, 9, 11.", "São 6 valores (par): a mediana é a média dos dois do meio.", "(5 + 7) / 2 = 6."]},
    {st: "Numa loja, os números de calçados vendidos num dia foram 36, 38, 38, 39, 40, 38 e 41. Qual é a moda?", o: ["36", "38", "38,6", "39", "41"], c: 1, sim: '36, 38, 38, 39, 40, 38, 41',
     s: ["A moda é o valor que mais se repete.", "O 38 aparece 3 vezes, mais que qualquer outro."]},
    {st: "Numa empresa, quatro funcionários ganham R$ 2000 e o diretor ganha R$ 22000. Qual medida representa melhor o salário típico?", o: ["A média, de R$ 6000.", "A mediana, de R$ 2000.", "A amplitude, de R$ 20000.", "A soma, de R$ 30000.", "O maior salário."], c: 1, sim: '2000, 2000, 2000, 2000, 22000',
     s: ["Média: 30000 / 5 = R$ 6000, mas ninguém ganha perto disso.", "Mediana: em ordem, o valor do meio é R$ 2000.", "Com um valor muito extremo, a mediana representa melhor o típico."]},
    {st: "Um aluno tirou 6 na prova (peso 3) e 9 no trabalho (peso 1). Qual é a média ponderada?", o: ["6,75", "7", "7,5", "8", "8,25"], c: 0,
     s: ["Média ponderada = (6 · 3 + 9 · 1) / (3 + 1).", "= (18 + 9) / 4 = 27 / 4.", "= 6,75."]}
  ], ex => { IN.value = ex; update(); });
}
