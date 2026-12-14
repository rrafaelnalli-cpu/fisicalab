{
  const {css, fmt, canvas} = FL;
  const $ = id => document.getElementById(id);
  const inA = $('ang'), inTan = $('tan'), inG = $('graph'), cv = $('cv');
  const rad = d => d * Math.PI / 180;
  const EXACT = {0:['0','1','0'],30:['1/2','√3/2','√3/3'],45:['√2/2','√2/2','1'],60:['√3/2','1/2','√3'],90:['1','0','—'],
    120:['√3/2','−1/2','−√3'],135:['√2/2','−√2/2','−1'],150:['1/2','−√3/2','−√3/3'],180:['0','−1','0'],210:['−1/2','−√3/2','√3/3'],
    225:['−√2/2','−√2/2','1'],240:['−√3/2','−1/2','√3'],270:['−1','0','—'],300:['−√3/2','1/2','−√3'],315:['−√2/2','√2/2','−1'],330:['−1/2','√3/2','−√3/3'],360:['0','1','0']};
  const RADS = {0:'0',30:'π/6',45:'π/4',60:'π/3',90:'π/2',120:'2π/3',135:'3π/4',150:'5π/6',180:'π',210:'7π/6',225:'5π/4',240:'4π/3',270:'3π/2',300:'5π/3',315:'7π/4',330:'11π/6',360:'2π'};

  const st = canvas(cv, draw);
  let geo = null;

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const a = +inA.value, t = rad(a), s = Math.sin(t), c = Math.cos(t);
    const ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), green = css('--ok'), grid = css('--grid');
    ctx.clearRect(0, 0, W, H);
    const showG = inG.checked && W > 560;
    const R = Math.min(H * .36, (showG ? W * .42 : W) * .36);
    const cx = showG ? R + 50 : W / 2, cy = H / 2;
    geo = {cx, cy, R};
    // eixos e círculo
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - R - 30, cy); ctx.lineTo(cx + R + 30, cy); ctx.moveTo(cx, cy - R - 30); ctx.lineTo(cx, cy + R + 30); ctx.stroke();
    ctx.strokeStyle = muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('1', cx + R + 10, cy + 16); ctx.fillText('−1', cx - R - 12, cy + 16); ctx.fillText('1', cx - 10, cy - R - 6);
    const px = cx + R * c, py = cy - R * s;
    // tangente
    if(inTan.checked && Math.abs(c) > 1e-6){
      const tg = s / c, lim = 2.2, tv = Math.max(-lim, Math.min(lim, tg));
      ctx.strokeStyle = green; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx + R, cy); ctx.lineTo(cx + R, cy - R * tv); ctx.stroke();
      ctx.globalAlpha = .35; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R, cy - R * tv); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = green; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('tg', cx + R + 8, cy - R * tv / 2);
    }
    // raio, cosseno e seno
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
    ctx.strokeStyle = blue; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, cy); ctx.stroke();
    ctx.strokeStyle = red; ctx.beginPath(); ctx.moveTo(px, cy); ctx.lineTo(px, py); ctx.stroke();
    ctx.font = '600 13px Inter, sans-serif';
    ctx.fillStyle = blue; ctx.textAlign = 'center'; ctx.fillText('cos', (cx + px) / 2, cy + (s >= 0 ? 18 : -8));
    ctx.fillStyle = red; ctx.textAlign = c >= 0 ? 'left' : 'right'; ctx.fillText('sen', px + (c >= 0 ? 8 : -8), (cy + py) / 2 + 4);
    // ângulo
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, -t, true); ctx.stroke();
    // ponto arrastável
    ctx.fillStyle = blue; ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = css('--bg'); ctx.lineWidth = 3; ctx.stroke();

    // gráfico do seno
    if(showG){
      const gx0 = cx + R + 70, gx1 = W - 24, gw = gx1 - gx0;
      const GX = d => gx0 + d / 360 * gw, GY = v => cy - v * R;
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      [0, 90, 180, 270, 360].forEach(d => { ctx.beginPath(); ctx.moveTo(GX(d), cy - R - 10); ctx.lineTo(GX(d), cy + R + 10); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(gx0, cy); ctx.lineTo(gx1, cy); ctx.stroke();
      ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
      [0, 90, 180, 270, 360].forEach(d => ctx.fillText(d + '°', GX(d), cy + R + 26));
      const curve = (f, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath();
        for(let d = 0; d <= 360; d += 3){ const X = GX(d), Y = GY(f(rad(d))); d ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); };
      ctx.globalAlpha = .3; curve(Math.cos, blue); ctx.globalAlpha = 1;
      curve(Math.sin, red);
      ctx.strokeStyle = red; ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(GX(a), GY(s)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = red; ctx.beginPath(); ctx.arc(GX(a), GY(s), 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = muted; ctx.textAlign = 'left'; ctx.fillText('y = sen θ (cos em azul claro)', gx0, cy - R - 16);
    }
  }

  function readouts(){
    const a = +inA.value, t = rad(a), s = Math.sin(t), c = Math.cos(t), e = EXACT[a];
    $('o_ang').textContent = a + '°';
    $('rA').textContent = a + '°' + (RADS[a] ? ' = ' + RADS[a] : '');
    $('rS').textContent = e ? e[0] : fmt(s, 3);
    $('rC').textContent = e ? e[1] : fmt(c, 3);
    $('rT').textContent = e ? e[2] : (Math.abs(c) < 1e-9 ? '—' : fmt(s / c, 3));
    const q = a % 360 === 0 || a % 90 === 0 ? null : Math.floor(a / 90) + 1;
    $('tip').textContent = q ? 'Ângulo no ' + q + 'º quadrante: seno ' + (s > 0 ? 'positivo' : 'negativo') + ' e cosseno ' + (c > 0 ? 'positivo' : 'negativo') + '. Confira: sen² + cos² = ' + fmt(s * s + c * c, 2) + '.'
      : 'Nos eixos, um dos dois vale zero e o outro vale 1 ou −1.';
    draw();
  }
  [inA, inTan, inG].forEach(el => el.addEventListener('input', readouts));
  document.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { inA.value = b.dataset.a; readouts(); }));

  // arrastar o ponto
  let drag = false;
  function fromPointer(e){
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left - geo.cx, y = geo.cy - (e.clientY - r.top);
    let d = Math.round(Math.atan2(y, x) * 180 / Math.PI); if(d < 0) d += 360;
    inA.value = d; readouts();
  }
  cv.addEventListener('pointerdown', e => {
    if(!geo) return;
    const r = cv.getBoundingClientRect(), dx = e.clientX - r.left - geo.cx, dy = e.clientY - r.top - geo.cy;
    if(Math.hypot(dx, dy) < geo.R + 40){ drag = true; cv.setPointerCapture(e.pointerId); fromPointer(e); }
  });
  cv.addEventListener('pointermove', e => { if(drag) fromPointer(e); });
  cv.addEventListener('pointerup', () => drag = false);
  readouts();

  const QS = [
    {st: "Uma rampa de 10 m de comprimento faz um ângulo de 30° com o chão. A que altura do chão está o topo da rampa?",
     o: ["2,5 m", "5 m", "8,7 m", "10 m", "20 m"], c: 1, sim: 30,
     s: ["A rampa é a hipotenusa e a altura é o cateto oposto ao ângulo de 30°.", "sen 30° = altura / 10, e sen 30° = 1/2.", "altura = 10 · 1/2 = 5 m."]},
    {st: "Sabendo que θ é um ângulo agudo e que sen θ = 0,6, qual é o valor de cos θ?",
     o: ["0,4", "0,6", "0,8", "1,0", "1,6"], c: 2,
     s: ["Use a relação fundamental: sen²θ + cos²θ = 1.", "0,36 + cos²θ = 1, então cos²θ = 0,64.", "Como θ é agudo, cos θ é positivo: cos θ = 0,8."]},
    {st: "Uma escada de 4 m está apoiada numa parede, formando 60° com o chão. A que distância da parede está o pé da escada?",
     o: ["1 m", "2 m", "2√3 m", "3 m", "4 m"], c: 1, sim: 60,
     s: ["A escada é a hipotenusa; a distância até a parede é o cateto adjacente ao ângulo de 60°.", "cos 60° = distância / 4, e cos 60° = 1/2.", "distância = 4 · 1/2 = 2 m."]},
    {st: "Qual é o valor de sen 150°?",
     o: ["−√3/2", "−1/2", "1/2", "√3/2", "1"], c: 2, sim: 150,
     s: ["150° está no 2º quadrante, onde o seno é positivo.", "150° = 180° − 30°, então sen 150° = sen 30°.", "sen 150° = 1/2."]},
    {st: "Um ângulo mede π/3 radianos. Quanto ele mede em graus?",
     o: ["30°", "45°", "60°", "90°", "120°"], c: 2, sim: 60,
     s: ["π rad equivale a 180°.", "π/3 = 180° / 3 = 60°."]},
    {st: "Uma pessoa a 20 m de um prédio vê o topo dele sob um ângulo de 45° com a horizontal (despreze a altura dos olhos). Qual é a altura do prédio?",
     o: ["10 m", "14 m", "20 m", "28 m", "40 m"], c: 2, sim: 45,
     s: ["A altura é o cateto oposto e a distância é o cateto adjacente: use a tangente.", "tg 45° = altura / 20, e tg 45° = 1.", "altura = 20 m."]}
  ];
  FL.quiz('fisicalab-trigonometria', QS, a => { inA.value = a; readouts(); });
}
