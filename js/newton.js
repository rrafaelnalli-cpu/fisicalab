{
  const {css, fmt, reduce, canvas, arrow} = FL;
  const $ = id => document.getElementById(id);
  const inA = $('ang'), inM = $('m'), inMu = $('mu'), inF = $('forces');
  const g = 10, LEN = 4; // rampa de 4 m
  let s = 0, v = 0, moving = false, last = 0;

  const st = canvas($('cv'), draw);
  function calc(){
    const th = +inA.value * Math.PI / 180, m = +inM.value, mu = +inMu.value;
    const P = m * g, Px = P * Math.sin(th), N = P * Math.cos(th);
    const slides = Px > mu * N + 1e-9;
    const fat = slides ? mu * N : Px;
    const a = slides ? (Px - fat) / m : 0;
    return {th, m, mu, P, Px, N, fat, a, slides};
  }

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const c = calc(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), green = css('--ok'), paper = css('--paper');
    ctx.clearRect(0, 0, W, H);
    const xb = W - 40, yb = H - 50;
    const L = Math.min(W - 120, (H - 110) / Math.max(Math.sin(c.th), .01), W * .8);
    const dx = Math.cos(c.th), dy = Math.sin(c.th);
    const T = [xb - L * dx, yb - L * dy];
    // rampa
    ctx.fillStyle = paper; ctx.strokeStyle = ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(T[0], T[1]); ctx.lineTo(xb, yb); ctx.lineTo(T[0], yb); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, yb); ctx.lineTo(W - 10, yb); ctx.stroke();
    // ângulo
    if(c.th > .01){
      ctx.strokeStyle = muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(xb, yb, 48, Math.PI, Math.PI + c.th); ctx.stroke();
      ctx.fillStyle = muted; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(inA.value + '°', xb - 54, yb - 8);
    }
    // bloco
    const size = 40 + c.m * 2, ppm = L / LEN;
    const sp = Math.min(s * ppm, L - size * .6);
    const nx = dy, ny = -dx; // normal para fora da rampa
    const cx = T[0] + dx * (sp + size / 2) + nx * size / 2, cy = T[1] + dy * (sp + size / 2) + ny * size / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(c.th);
    ctx.fillStyle = blue; ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.fillStyle = '#fff'; ctx.font = '600 12px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(c.m + ' kg', 0, 4);
    ctx.restore();
    // forças
    if(inF.checked){
      const k = 130 / c.P;
      const lab = (t, x, y, col) => { ctx.fillStyle = col; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(t, x + 6, y); };
      arrow(ctx, cx, cy, cx, cy + c.P * k, ink, 2.5); lab('P', cx, cy + c.P * k, ink);
      arrow(ctx, cx, cy, cx + nx * c.N * k, cy + ny * c.N * k, green, 2.5); lab('N', cx + nx * c.N * k, cy + ny * c.N * k, green);
      if(c.Px > .01){
        arrow(ctx, cx, cy, cx + dx * c.Px * k, cy + dy * c.Px * k, red, 2.5); lab('Pₓ', cx + dx * c.Px * k, cy + dy * c.Px * k + 14, red);
        arrow(ctx, cx, cy, cx - dx * c.fat * k, cy - dy * c.fat * k, css('--muted'), 2.5); lab('Fat', cx - dx * c.fat * k - 34, cy - dy * c.fat * k - 10, muted);
      }
    }
    ctx.fillStyle = muted; ctx.font = '13px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(c.slides ? 'o bloco desliza com a = ' + fmt(c.a, 2) + ' m/s²' : 'o atrito segura o bloco parado', 20, 26);
  }

  function readouts(){
    const c = calc();
    $('o_ang').textContent = inA.value + '°';
    $('o_m').textContent = inM.value + ' kg';
    $('o_mu').textContent = fmt(c.mu, 2);
    $('rPx').textContent = fmt(c.Px) + ' N';
    $('rN').textContent = fmt(c.N) + ' N';
    $('rFat').textContent = fmt(c.fat) + ' N' + (c.slides ? '' : ' (estático)');
    $('rA').textContent = fmt(c.a, 2) + ' m/s²';
    const lim = Math.atan(c.mu) * 180 / Math.PI;
    $('tip').textContent = c.mu === 0
      ? 'Sem atrito, qualquer inclinação faz o bloco deslizar, com a = g · sen θ.'
      : 'Com μ = ' + fmt(c.mu, 2) + ', o bloco só desliza acima de ' + fmt(lim) + '° (quando tg θ passa de μ). Repare que a massa não muda a aceleração.';
    draw();
  }
  function reset(){ s = 0; v = 0; moving = false; draw(); }
  [inA, inM, inMu].forEach(el => el.addEventListener('input', () => { reset(); readouts(); }));
  inF.addEventListener('input', draw);
  $('back').addEventListener('click', reset);
  $('go').addEventListener('click', () => {
    reset();
    const c = calc();
    if(!c.slides){ $('tip').textContent = 'O bloco não se mexe: o atrito estático (' + fmt(c.fat) + ' N) equilibra a componente do peso. Aumente a inclinação ou diminua μ.'; return; }
    if(reduce){ s = LEN; draw(); return; }
    moving = true; last = performance.now();
    const loop = now => {
      if(!moving) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      v += c.a * dt; s += v * dt;
      if(s >= LEN){ s = LEN; moving = false; $('tip').textContent = 'Chegou embaixo em ' + fmt(Math.sqrt(2 * LEN / c.a), 2) + ' s, a ' + fmt(v, 1) + ' m/s (rampa de 4 m).'; }
      draw(); if(moving) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  readouts();

  const QS = [
    {st: "Uma força resultante de 20 N é aplicada a um carrinho de 4 kg. Qual é a aceleração do carrinho?",
     o: ["0,2 m/s²", "5 m/s²", "16 m/s²", "24 m/s²", "80 m/s²"], c: 1,
     s: ["Segunda lei de Newton: F = m · a, então a = F / m.", "a = 20 / 4 = 5 m/s²."]},
    {st: "Um bloco desliza por um plano inclinado de 30°, sem atrito. Qual é a sua aceleração? (sen 30° = 0,5)",
     o: ["2,5 m/s²", "5 m/s²", "8,7 m/s²", "10 m/s²", "Depende da massa"], c: 1, sim: {ang: 30, m: 5, mu: 0},
     s: ["Sem atrito, só a componente do peso ao longo da rampa acelera o bloco: m · a = m · g · sen θ.", "A massa cancela: a = g · sen θ.", "a = 10 · 0,5 = 5 m/s²."]},
    {st: "Quando um ônibus freia de repente, os passageiros em pé são \"jogados\" para frente. Esse fenômeno é explicado:",
     o: ["pela 1ª lei de Newton (inércia).", "pela 2ª lei de Newton.", "pela 3ª lei de Newton.", "pela lei da gravitação.", "pelo princípio de Arquimedes."], c: 0,
     s: ["Os passageiros estavam em movimento junto com o ônibus.", "Quando o ônibus freia, nenhuma força freia os passageiros na mesma hora.", "Por inércia, eles tendem a continuar em movimento, e parecem ser jogados para frente."]},
    {st: "Um cavalo puxa uma carroça. Pela 3ª lei de Newton, a carroça puxa o cavalo com força de mesmo valor e sentido oposto. Mesmo assim, o conjunto se move porque:",
     o: ["a força do cavalo é um pouco maior.", "as forças de ação e reação atuam em corpos diferentes.", "a reação só aparece depois que o movimento começa.", "a carroça tem menos massa.", "a gravidade ajuda o cavalo."], c: 1,
     s: ["Ação e reação sempre têm o mesmo valor, mas atuam em corpos diferentes, por isso não se anulam.", "O que faz o cavalo andar é o chão empurrando as patas dele para frente (reação ao empurrão das patas no chão).", "Se essa força do chão supera o puxão da carroça, o conjunto acelera."]},
    {st: "Um caixote de 10 kg é arrastado sobre um piso horizontal com coeficiente de atrito cinético 0,2. Qual é o valor da força de atrito?",
     o: ["2 N", "10 N", "20 N", "50 N", "100 N"], c: 2,
     s: ["No piso horizontal, a normal é igual ao peso: N = m · g = 10 · 10 = 100 N.", "F_at = μ · N = 0,2 · 100 = 20 N."]},
    {st: "Um astronauta tem massa de 60 kg na Terra. Na Lua, onde g = 1,6 m/s², quais são a massa e o peso dele?",
     o: ["10 kg e 16 N", "60 kg e 96 N", "60 kg e 600 N", "96 kg e 60 N", "37,5 kg e 60 N"], c: 1,
     s: ["A massa é a quantidade de matéria e não muda de um lugar para outro: 60 kg.", "O peso depende da gravidade: P = m · g = 60 · 1,6 = 96 N."]}
  ];
  FL.quiz('fisicalab-newton', QS, q => { inA.value = q.ang; inM.value = q.m; inMu.value = q.mu; reset(); readouts(); });
}
