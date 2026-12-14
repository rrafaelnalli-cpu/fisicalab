{
  const {css, fmt, reduce, canvas} = FL;
  const $ = id => document.getElementById(id);
  const inH = $('h'), inM = $('m'), inFr = $('fric');
  const g = 10, XM = 6, K = 10.5 / (XM * XM); // rampa y = K x², 10,5 m de altura nas bordas
  let x = -Math.sqrt(5 / K), vx = 0, running = false, last = 0, E0 = 0;

  const st = canvas($('cv'), draw);
  const yOf = x => K * x * x;
  const speed = () => Math.abs(vx) * Math.sqrt(1 + 4 * K * K * x * x);

  function start(){ x = -Math.sqrt(+inH.value / K); vx = 0; E0 = +inM.value * g * +inH.value; }

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const m = +inM.value, h0 = +inH.value;
    const ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid'), paper = css('--paper'), ok = css('--ok');
    ctx.clearRect(0, 0, W, H);
    const gw = W * (W > 560 ? .74 : 1), pad = 34, sx = (gw - pad * 2) / (2 * XM), sy = (H - 70) / 11;
    const X = x => pad + (x + XM) * sx, Y = y => H - 30 - y * sy;
    // grade de altura
    ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'right';
    for(let y = 0; y <= 10; y += 2){
      ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, Y(y)); ctx.lineTo(gw - 10, Y(y)); ctx.stroke();
      ctx.fillStyle = muted; ctx.fillText(y + ' m', pad - 4, Y(y) + 4);
    }
    // altura de largada
    ctx.strokeStyle = red; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad, Y(h0)); ctx.lineTo(gw - 10, Y(h0)); ctx.stroke(); ctx.setLineDash([]);
    // rampa
    ctx.fillStyle = paper; ctx.strokeStyle = ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(X(-XM), Y(yOf(-XM)));
    for(let i = 0; i <= 120; i++){ const xx = -XM + 2 * XM * i / 120; ctx.lineTo(X(xx), Y(yOf(xx))); }
    ctx.lineTo(X(XM), H - 30); ctx.lineTo(X(-XM), H - 30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); for(let i = 0; i <= 120; i++){ const xx = -XM + 2 * XM * i / 120; i ? ctx.lineTo(X(xx), Y(yOf(xx))) : ctx.moveTo(X(xx), Y(yOf(xx))); } ctx.stroke();
    // skatista (bola sobre a rampa)
    const y = yOf(x);
    const bx = X(x), by = Y(y) - 13;
    ctx.fillStyle = blue; ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '600 10px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(m + '', bx, by + 3);
    // barras de energia
    const Ep = m * g * y, Ec = m * speed() ** 2 / 2, Et = Math.max(0, E0 - Ep - Ec);
    const Emax = m * g * 10.5;
    const bars = [['Ep', Ep, blue], ['Ec', Ec, red], ['calor', Et, ok]];
    const bw0 = W > 560 ? gw + 10 : W - 150, bwid = W > 560 ? (W - gw - 30) / 3 - 6 : 36, bh = W > 560 ? H - 90 : 110, by0 = W > 560 ? 40 : 30;
    bars.forEach(([l, e, col], i) => {
      const bxx = bw0 + i * (bwid + 8), hh = Math.min(bh, e / Emax * bh);
      ctx.fillStyle = paper; ctx.fillRect(bxx, by0, bwid, bh);
      ctx.fillStyle = col; ctx.fillRect(bxx, by0 + bh - hh, bwid, hh);
      ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(l, bxx + bwid / 2, by0 + bh + 16);
    });
    if(W > 560){ ctx.fillStyle = muted; ctx.textAlign = 'left'; ctx.fillText('energia (J)', bw0, 24); }
  }

  function readouts(){
    const m = +inM.value, h0 = +inH.value;
    $('o_h').textContent = fmt(h0) + ' m';
    $('o_m').textContent = m + ' kg';
    $('rEp0').textContent = fmt(m * g * h0, 0) + ' J';
    $('rVmax').textContent = fmt(Math.sqrt(2 * g * h0), 1) + ' m/s';
    $('rH').textContent = fmt(yOf(x), 1) + ' m';
    $('rV').textContent = fmt(speed(), 1) + ' m/s';
  }

  function step(dt){
    // conta-gotas: integra a equação do movimento sobre a curva y = K x²
    const n = 8, h = dt / n;
    for(let i = 0; i < n; i++){
      const ax = -(4 * K * K * x * vx * vx + 2 * g * K * x) / (1 + 4 * K * K * x * x);
      vx += ax * h; x += vx * h;
      if(inFr.checked) vx *= 1 - .25 * h;
    }
    if(!inFr.checked){
      // corrige pequenas perdas numéricas: mantém a energia constante
      const m = +inM.value, Ek = E0 - m * g * yOf(x);
      if(Ek > 0){ const sp = Math.sqrt(2 * Ek / m) / Math.sqrt(1 + 4 * K * K * x * x); vx = Math.sign(vx || 1) * sp; }
    }
  }

  function loop(now){
    if(!running) return;
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    step(dt); readouts(); draw();
    if(inFr.checked && speed() < .05 && Math.abs(x) < .05){ running = false; $('tip').textContent = 'Com atrito, toda a energia inicial virou calor e o skatista parou no fundo.'; }
    requestAnimationFrame(loop);
  }

  function go(){
    start(); running = !reduce; last = performance.now();
    $('tip').textContent = inFr.checked ? 'Repare na barra verde: a energia "perdida" vira calor, e ele sobe cada vez menos.' : 'Sem atrito, o skatista sempre volta exatamente à altura de onde saiu.';
    if(running) requestAnimationFrame(loop); else { readouts(); draw(); }
  }
  $('go').addEventListener('click', go);
  $('stop').addEventListener('click', () => { running = false; });
  [inH, inM].forEach(el => el.addEventListener('input', () => { running = false; start(); readouts(); draw(); }));
  inFr.addEventListener('input', go);
  start(); readouts();

  const QS = [
    {st: "Um vaso de 2 kg está numa prateleira a 5 m do chão. Qual é a sua energia potencial gravitacional em relação ao chão?",
     o: ["10 J", "20 J", "50 J", "100 J", "200 J"], c: 3,
     s: ["E_p = m · g · h.", "E_p = 2 · 10 · 5 = 100 J."]},
    {st: "Uma pedra é solta do alto de um prédio de 20 m. Desprezando a resistência do ar, com que velocidade ela chega ao chão?",
     o: ["10 m/s", "14 m/s", "20 m/s", "40 m/s", "200 m/s"], c: 2,
     s: ["Toda a energia potencial vira cinética: m g h = m v² / 2.", "A massa cancela: v = √(2 g h) = √(2 · 10 · 20) = √400.", "v = 20 m/s."]},
    {st: "Um carro de 1000 kg anda a 20 m/s (72 km/h). Qual é a sua energia cinética?",
     o: ["10 000 J", "20 000 J", "100 000 J", "200 000 J", "400 000 J"], c: 3,
     s: ["E_c = m · v² / 2.", "E_c = 1000 · 20² / 2 = 1000 · 400 / 2.", "E_c = 200 000 J."]},
    {st: "Um carrinho de montanha-russa parte do repouso do alto de uma rampa de 30 m. Desprezando o atrito, qual é a maior altura que ele pode atingir depois?",
     o: ["15 m", "Menos de 30 m", "Exatamente 30 m", "Mais de 30 m", "60 m"], c: 2, sim: {h: 8, fr: false},
     s: ["Sem atrito, a energia mecânica se conserva.", "No ponto mais alto possível, a velocidade volta a zero e toda a energia é potencial de novo.", "Então ele volta exatamente à altura inicial: 30 m. Nunca mais que isso."]},
    {st: "Um elevador ergue 500 kg a uma altura de 10 m em 20 s, com velocidade constante. Qual é a potência mínima do motor?",
     o: ["250 W", "1000 W", "2500 W", "5000 W", "50 000 W"], c: 2,
     s: ["A energia ganha é potencial: E = m g h = 500 · 10 · 10 = 50 000 J.", "Potência: P = E / Δt = 50 000 / 20.", "P = 2500 W."]},
    {st: "Numa usina hidrelétrica, a sequência principal de transformações de energia é:",
     o: ["elétrica → cinética → potencial.", "potencial gravitacional → cinética → elétrica.", "térmica → cinética → elétrica.", "química → térmica → elétrica.", "nuclear → térmica → elétrica."], c: 1,
     s: ["A água represada no alto tem energia potencial gravitacional.", "Ao descer, ela ganha velocidade (energia cinética) e gira as turbinas.", "O gerador ligado às turbinas transforma isso em energia elétrica."]}
  ];
  FL.quiz('fisicalab-energia', QS, q => { inH.value = q.h; inFr.checked = q.fr; go(); });
}
