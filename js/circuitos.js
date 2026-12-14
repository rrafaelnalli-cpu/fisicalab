{
  const {css, fmt, reduce, canvas} = FL;
  const $ = id => document.getElementById(id);
  const inV = $('V'), in1 = $('R1'), in2 = $('R2');
  let mode = 'serie';
  let phase = 0, last = performance.now();

  function calc(){
    const V = +inV.value, R1 = +in1.value, R2 = +in2.value;
    if(mode === 'serie'){
      const Req = R1 + R2, I = V / Req;
      return {V, R1, R2, Req, I, I1: I, I2: I, U1: R1 * I, U2: R2 * I};
    }
    const Req = R1 * R2 / (R1 + R2), I1 = V / R1, I2 = V / R2;
    return {V, R1, R2, Req, I: I1 + I2, I1, I2, U1: V, U2: V};
  }

  const st = canvas($('cv'), draw);

  function resistor(ctx, x1, y1, x2, y2, color){
    // zigue-zague entre (x1,y1) e (x2,y2)
    const n = 6, dx = (x2 - x1) / (n * 2), dy = (y2 - y1) / (n * 2);
    const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L * 9, ny = (x2 - x1) / L * 9;
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1);
    for(let k = 1; k < n * 2; k++){
      const s = k % 2 ? 1 : -1;
      ctx.lineTo(x1 + dx * k + nx * s, y1 + dy * k + ny * s);
    }
    ctx.lineTo(x2, y2); ctx.stroke();
  }

  function dotsOn(ctx, pts, offset, color){
    // distribui bolinhas ao longo do circuito fechado pts
    const segs = [];
    let total = 0;
    for(let i = 0; i < pts.length; i++){
      const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push([a, b, L]); total += L;
    }
    const gap = 30;
    ctx.fillStyle = color;
    for(let d = ((offset % gap) + gap) % gap; d < total; d += gap){
      let r = d;
      for(const [a, b, L] of segs){
        if(r <= L){
          const t = r / L;
          ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 3.5, 0, Math.PI * 2); ctx.fill();
          break;
        }
        r -= L;
      }
    }
  }

  function label(ctx, txt, x, y, color, align = 'center'){
    ctx.fillStyle = color; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = align; ctx.fillText(txt, x, y);
  }

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const c = calc(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), line = css('--line');
    ctx.clearRect(0, 0, W, H);
    const x0 = Math.max(70, W * .14), x1 = W - Math.max(60, W * .12), y0 = H * .2, y1 = H * .8;
    const by = (y0 + y1) / 2;

    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const wire = (pts) => { ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach(p => ctx.lineTo(...p)); ctx.stroke(); };

    // bateria
    wire([[x0, y0], [x0, by - 14]]); wire([[x0, by + 14], [x0, y1]]);
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 - 22, by - 14); ctx.lineTo(x0 + 22, by - 14); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 - 12, by + 4); ctx.lineTo(x0 + 12, by + 4); ctx.stroke();
    label(ctx, c.V + ' V', x0 - 30, by + 5, ink, 'right');
    label(ctx, '+', x0 + 30, by - 10, muted, 'left');

    let loops;
    if(mode === 'serie'){
      const rx = (x0 + x1) / 2, ry = (y0 + y1) / 2;
      ctx.strokeStyle = ink; ctx.lineWidth = 3;
      wire([[x0, y0], [rx - 45, y0]]); wire([[rx + 45, y0], [x1, y0], [x1, ry - 45]]);
      wire([[x1, ry + 45], [x1, y1], [x0, y1]]);
      resistor(ctx, rx - 45, y0, rx + 45, y0, red);
      resistor(ctx, x1, ry - 45, x1, ry + 45, blue);
      label(ctx, 'R₁ = ' + c.R1 + ' Ω', rx, y0 - 22, red);
      label(ctx, fmt(c.U1) + ' V · ' + fmt(c.I1, 2) + ' A', rx, y0 + 34, muted);
      label(ctx, 'R₂ = ' + c.R2 + ' Ω', x1 - 22, ry - 6, blue, 'right');
      label(ctx, fmt(c.U2) + ' V · ' + fmt(c.I2, 2) + ' A', x1 - 22, ry + 14, muted, 'right');
      loops = [[[[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c.I]];
    } else {
      const xa = x0 + (x1 - x0) * .5, xb = x1, ry = (y0 + y1) / 2;
      ctx.strokeStyle = ink; ctx.lineWidth = 3;
      wire([[x0, y0], [xb, y0]]); wire([[x0, y1], [xb, y1]]);
      wire([[xa, y0], [xa, ry - 45]]); wire([[xa, ry + 45], [xa, y1]]);
      wire([[xb, y0], [xb, ry - 45]]); wire([[xb, ry + 45], [xb, y1]]);
      resistor(ctx, xa, ry - 45, xa, ry + 45, red);
      resistor(ctx, xb, ry - 45, xb, ry + 45, blue);
      label(ctx, 'R₁ = ' + c.R1 + ' Ω', xa - 22, ry - 6, red, 'right');
      label(ctx, fmt(c.I1, 2) + ' A', xa - 22, ry + 14, muted, 'right');
      label(ctx, 'R₂ = ' + c.R2 + ' Ω', xb - 22, ry - 6, blue, 'right');
      label(ctx, fmt(c.I2, 2) + ' A', xb - 22, ry + 14, muted, 'right');
      ctx.fillStyle = ink;
      [[xa, y0], [xa, y1]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 5, 0, Math.PI * 2); ctx.fill(); });
      loops = [[[[x0, y0], [xa, y0], [xa, y1], [x0, y1]], c.I1], [[[x0, y0], [xb, y0], [xb, y1], [x0, y1]], c.I2]];
    }
    // corrente (sentido convencional: sai do + da bateria)
    loops.forEach(([pts, I]) => dotsOn(ctx, pts, phase * I, css('--ok')));
    label(ctx, 'corrente total: ' + fmt(c.I, 2) + ' A', W / 2, H - 14, muted);
  }

  function readouts(){
    const c = calc();
    [inV, in1, in2].forEach(el => $('o_' + el.id).textContent = el.value + el.dataset.unit);
    $('rReq').textContent = fmt(c.Req) + ' Ω';
    $('rI').textContent = fmt(c.I, 2) + ' A';
    $('rP').textContent = fmt(c.V * c.I) + ' W';
    $('rU').textContent = fmt(c.U1) + ' · ' + fmt(c.U2) + ' V';
    $('tip').textContent = mode === 'serie'
      ? 'Em série a corrente é a mesma nos dois resistores e as tensões se somam: ' + fmt(c.U1) + ' + ' + fmt(c.U2) + ' = ' + c.V + ' V.'
      : 'Em paralelo cada resistor recebe os ' + c.V + ' V inteiros, e as correntes se somam. Por isso a corrente total aumentou.';
    draw();
  }

  [inV, in1, in2].forEach(el => el.addEventListener('input', readouts));
  function setMode(m){
    mode = m;
    $('serie').classList.toggle('on', m === 'serie');
    $('paralelo').classList.toggle('on', m === 'paralelo');
    readouts();
  }
  $('serie').addEventListener('click', () => setMode('serie'));
  $('paralelo').addEventListener('click', () => setMode('paralelo'));

  function loop(now){
    phase += (now - last) / 1000 * 60; last = now;
    draw();
    requestAnimationFrame(loop);
  }
  readouts();
  if(!reduce) requestAnimationFrame(loop);

  const QS = [
    {st: "Um resistor de 10 Ω é ligado a uma fonte de 12 V. Qual é a corrente elétrica que passa por ele?",
     o: ["0,12 A", "0,83 A", "1,2 A", "12 A", "120 A"], c: 2, sim: {m: 'serie', V: 12, R1: 10, R2: 1},
     s: ["Pela lei de Ohm, U = R · i, então i = U / R.", "i = 12 / 10 = 1,2 A."]},
    {st: "Dois resistores, de 4 Ω e 6 Ω, são ligados em série a uma bateria de 20 V. Qual é a corrente no circuito?",
     o: ["1 A", "2 A", "3,3 A", "5 A", "8,3 A"], c: 1, sim: {m: 'serie', V: 20, R1: 4, R2: 6},
     s: ["Em série, as resistências se somam: R_eq = 4 + 6 = 10 Ω.", "i = U / R_eq = 20 / 10 = 2 A."]},
    {st: "Dois resistores, de 6 Ω e 3 Ω, são ligados em paralelo. Qual é a resistência equivalente da associação?",
     o: ["2 Ω", "3 Ω", "4,5 Ω", "9 Ω", "18 Ω"], c: 0, sim: {m: 'paralelo', V: 12, R1: 6, R2: 3},
     s: ["Para dois resistores em paralelo: R_eq = (R₁ · R₂) / (R₁ + R₂).", "R_eq = (6 · 3) / (6 + 3) = 18 / 9 = 2 Ω.", "Repare que é menor que o menor resistor (3 Ω), como sempre acontece em paralelo."]},
    {st: "Um chuveiro elétrico tem potência de 4400 W quando ligado em 220 V. Qual é a corrente elétrica que passa por ele?",
     o: ["0,05 A", "2 A", "10 A", "20 A", "50 A"], c: 3,
     s: ["Potência: P = U · i, então i = P / U.", "i = 4400 / 220 = 20 A."]},
    {st: "Em uma casa, várias lâmpadas iguais estão ligadas em paralelo na mesma tomada. Se uma delas queimar, as outras:",
     o: ["apagam todas.", "continuam acesas com o mesmo brilho.", "ficam mais fracas.", "ficam mais fortes.", "piscam até queimar."], c: 1,
     s: ["Em paralelo, cada lâmpada fica ligada diretamente na tensão da rede, por um caminho próprio.", "Se uma queima, só o caminho dela se abre. As outras continuam com a mesma tensão.", "Mesma tensão e mesma resistência significam mesma corrente e mesmo brilho."]},
    {st: "Uma lâmpada de 100 W fica acesa 5 horas por dia durante 30 dias. Quanta energia elétrica ela consome nesse período?",
     o: ["0,5 kWh", "3 kWh", "15 kWh", "150 kWh", "15000 kWh"], c: 2,
     s: ["Energia: E = P · Δt. Use P em kW e Δt em horas.", "P = 100 W = 0,1 kW e Δt = 5 h × 30 = 150 h.", "E = 0,1 × 150 = 15 kWh."]}
  ];
  FL.quiz('fisicalab-circuitos', QS, s => {
    inV.value = s.V; in1.value = s.R1; in2.value = s.R2; setMode(s.m);
  });
}
