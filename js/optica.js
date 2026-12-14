{
  const {css, fmt, canvas, arrow} = FL;
  const $ = id => document.getElementById(id);
  const inA = $('ang'), inN1 = $('n1'), inN2 = $('n2');
  const NAMES = {'1': 'Ar', '1.33': 'Água', '1.5': 'Vidro', '2.42': 'Diamante'};
  const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;

  const st = canvas($('cv'), draw);
  function calc(){
    const a = +inA.value, n1 = +inN1.value, n2 = +inN2.value;
    const s2 = n1 * Math.sin(rad(a)) / n2;
    const total = s2 > 1;
    const b = total ? null : deg(Math.asin(s2));
    const L = n1 > n2 ? deg(Math.asin(n2 / n1)) : null;
    return {a, n1, n2, b, total, L};
  }

  function tint(n){ return Math.min(.38, .04 + (n - 1) * .22); }

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const c = calc(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue');
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .44;
    // meios
    ctx.fillStyle = blue;
    ctx.globalAlpha = tint(c.n1); ctx.fillRect(0, 0, W, cy);
    ctx.globalAlpha = tint(c.n2); ctx.fillRect(0, cy, W, H - cy);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
    ctx.fillStyle = ink; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(NAMES[inN1.value] + ' (n = ' + fmt(c.n1, 2) + ')', 14, 24);
    ctx.fillText(NAMES[inN2.value] + ' (n = ' + fmt(c.n2, 2) + ')', 14, H - 14);
    // normal
    ctx.strokeStyle = muted; ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('normal', cx, cy - R - 6);

    const ar = rad(c.a);
    const sx = cx - R * Math.sin(ar), sy = cy - R * Math.cos(ar);
    // incidente
    ctx.lineCap = 'round';
    arrow(ctx, sx, sy, cx - (R * .02) * Math.sin(ar), cy - (R * .02) * Math.cos(ar), red, 4);
    // refletido (fraco, ou forte na reflexão total)
    ctx.globalAlpha = c.total ? 1 : .35;
    arrow(ctx, cx, cy, cx + R * Math.sin(ar), cy - R * Math.cos(ar), red, c.total ? 4 : 2.5);
    ctx.globalAlpha = 1;
    // refratado
    if(!c.total){
      const br = rad(c.b);
      arrow(ctx, cx, cy, cx + R * Math.sin(br), cy + R * Math.cos(br), red, 4);
      ctx.strokeStyle = blue; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 46, Math.PI / 2 - br, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = blue; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('θ₂ = ' + fmt(c.b) + '°', cx + 10 + 52 * Math.sin(br / 2), cy + 60 * Math.cos(br / 2) + 6);
    } else {
      ctx.fillStyle = red; ctx.font = '700 16px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Reflexão total!', cx, cy + 40);
    }
    // ângulo de incidência
    ctx.strokeStyle = red; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 46, -Math.PI / 2 - ar, -Math.PI / 2); ctx.stroke();
    ctx.fillStyle = red; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('θ₁ = ' + c.a + '°', cx - 10 - 52 * Math.sin(ar / 2), cy - 60 * Math.cos(ar / 2));
  }

  function readouts(){
    const c = calc();
    $('o_ang').textContent = c.a + '°';
    $('rI').textContent = c.a + '°';
    $('rR').textContent = c.total ? 'não há' : fmt(c.b) + '°';
    $('rL').textContent = c.L == null ? 'não existe' : fmt(c.L) + '°';
    $('rV').textContent = fmt(3 / c.n2, 2) + ' × 10⁸ m/s';
    let tip;
    if(c.total) tip = 'O ângulo passou do limite (' + fmt(c.L) + '°): a luz não consegue sair e volta inteira. É assim que a fibra óptica funciona.';
    else if(c.n2 > c.n1) tip = 'A luz entrou num meio mais refringente, ficou mais lenta e se aproximou da normal.';
    else if(c.n2 < c.n1) tip = 'A luz saiu para um meio menos refringente e se afastou da normal. Aumente o ângulo até passar de ' + fmt(c.L) + '°.';
    else tip = 'Mesmo índice nos dois meios: a luz passa reto, sem desviar.';
    $('tip').textContent = tip;
    draw();
  }
  [inA, inN1, inN2].forEach(el => el.addEventListener('input', readouts));
  readouts();

  const QS = [
    {st: "Um raio de luz incide num espelho plano formando 35° com a normal. Qual é o ângulo entre o raio refletido e a normal?",
     o: ["35°", "55°", "70°", "90°", "145°"], c: 0,
     s: ["Pela lei da reflexão, o ângulo de reflexão é igual ao de incidência.", "Os dois são medidos a partir da normal, então o refletido também faz 35°."]},
    {st: "Um raio de luz passa do ar (n = 1) para um material de índice de refração √3, com ângulo de incidência de 60°. Qual é o ângulo de refração? (sen 60° = √3/2)",
     o: ["15°", "30°", "45°", "60°", "90°"], c: 1,
     s: ["Lei de Snell: n₁ · sen θ₁ = n₂ · sen θ₂.", "1 · (√3/2) = √3 · sen θ₂, então sen θ₂ = 1/2.", "θ₂ = 30°. A luz se aproximou da normal, como esperado ao entrar num meio mais refringente."]},
    {st: "O índice de refração de um vidro é 1,5. Sabendo que a luz no vácuo viaja a 3 × 10⁸ m/s, qual é a velocidade da luz nesse vidro?",
     o: ["1,5 × 10⁸ m/s", "2 × 10⁸ m/s", "3 × 10⁸ m/s", "4,5 × 10⁸ m/s", "6 × 10⁸ m/s"], c: 1, sim: {a: 40, n1: '1', n2: '1.5'},
     s: ["n = c / v, então v = c / n.", "v = 3 × 10⁸ / 1,5 = 2 × 10⁸ m/s."]},
    {st: "Ao colocar um lápis dentro de um copo com água, ele parece \"quebrado\" na superfície. Esse efeito é explicado pela:",
     o: ["reflexão da luz.", "refração da luz.", "difração do som.", "absorção da luz pela água.", "dispersão das cores."], c: 1, sim: {a: 45, n1: '1.33', n2: '1'},
     s: ["A luz que vem da parte submersa do lápis passa da água para o ar.", "Ao mudar de meio, ela muda de direção (refração).", "Nosso cérebro supõe que a luz veio em linha reta, então vemos o lápis num lugar diferente."]},
    {st: "A fibra óptica transmite luz por quilômetros sem que ela escape pelas paredes. Isso acontece por causa da:",
     o: ["refração simples.", "reflexão difusa.", "reflexão total.", "difração.", "polarização."], c: 2, sim: {a: 60, n1: '1.5', n2: '1'},
     s: ["O núcleo da fibra tem índice de refração maior que o revestimento.", "A luz bate nas paredes com ângulo maior que o ângulo limite.", "Assim ela é totalmente refletida e segue presa dentro da fibra."]},
    {st: "Um material tem índice de refração 2. Qual é o ângulo limite para a luz que passa desse material para o ar (n = 1)?",
     o: ["15°", "30°", "45°", "60°", "Não existe ângulo limite"], c: 1, sim: {a: 30, n1: '2.42', n2: '1'},
     s: ["sen L = n_menor / n_maior.", "sen L = 1 / 2, então L = 30°.", "Acima de 30°, a luz sofre reflexão total."]}
  ];
  FL.quiz('fisicalab-optica', QS, s => {
    inA.value = s.a; inN1.value = s.n1; inN2.value = s.n2; readouts();
  });
}
