{
  const {css, canvas, num, out} = FL;
  const $ = id => document.getElementById(id);
  const SOL = $('sol'), M1 = $('m1'), M2 = $('m2'), M3 = $('m3');
  const PI = 3.14;
  const r3 = x => num(Math.round(x * 1000) / 1000, 3);
  const st = canvas($('cv'), draw);
  const LABELS = {cubo: ['Aresta a', '—', '—'], par: ['Comprimento a', 'Largura b', 'Altura c'], cil: ['Raio r', '—', 'Altura h'], cone: ['Raio r', '—', 'Altura h'], esf: ['Raio r', '—', '—']};

  function calc(){
    const s = SOL.value, a = +M1.value, b = +M2.value, c = +M3.value;
    switch(s){
      case 'cubo': return {V: a ** 3, Ab: a * a, fm: 'V = a³'};
      case 'par': return {V: a * b * c, Ab: a * b, fm: 'V = a · b · c'};
      case 'cil': return {V: PI * a * a * c, Ab: PI * a * a, fm: 'V = π · r² · h'};
      case 'cone': return {V: PI * a * a * c / 3, Ab: PI * a * a, fm: 'V = π · r² · h / 3'};
      case 'esf': return {V: 4 * PI * a ** 3 / 3, Ab: null, fm: 'V = 4 · π · r³ / 3'};
    }
  }
  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const s = SOL.value, a = +M1.value, b = +M2.value, c = +M3.value;
    const ink = css('--ink'), red = css('--red'), blue = css('--blue'), muted = css('--muted');
    ctx.clearRect(0, 0, W, H);
    const dims = {cubo: [a, a, a], par: [a, b, c], cil: [2 * a, 2 * a, c], cone: [2 * a, 2 * a, c], esf: [2 * a, 2 * a, 2 * a]}[s];
    const k = .45; // profundidade oblíqua
    const sc = Math.min((W - 140) / (dims[0] + dims[1] * k), (H - 110) / (dims[2] + dims[1] * k));
    const w = dims[0] * sc, d = dims[1] * sc * k, h = dims[2] * sc;
    const x0 = W / 2 - (w + d) / 2, y0 = H / 2 + (h + d) / 2 - 10;
    ctx.lineWidth = 2.5; ctx.strokeStyle = blue; ctx.fillStyle = blue;
    const lab = (t, x, y, al = 'center') => { ctx.fillStyle = red; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = al; ctx.fillText(t, x, y); };
    if(s === 'cubo' || s === 'par'){
      const F = [[x0, y0], [x0 + w, y0], [x0 + w, y0 - h], [x0, y0 - h]], off = [d, -d];
      ctx.globalAlpha = .15; ctx.beginPath(); ctx.moveTo(...F[0]); F.forEach(p => ctx.lineTo(...p)); ctx.fill();
      ctx.beginPath(); ctx.moveTo(F[3][0], F[3][1]); ctx.lineTo(F[3][0] + d, F[3][1] - d); ctx.lineTo(F[2][0] + d, F[2][1] - d); ctx.lineTo(F[2][0], F[2][1]); ctx.fill();
      ctx.beginPath(); ctx.moveTo(F[1][0], F[1][1]); ctx.lineTo(F[1][0] + d, F[1][1] - d); ctx.lineTo(F[2][0] + d, F[2][1] - d); ctx.lineTo(F[2][0], F[2][1]); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(...F[0]); F.forEach(p => ctx.lineTo(...p)); ctx.closePath();
      [1, 2, 3].forEach(i => { ctx.moveTo(...F[i]); ctx.lineTo(F[i][0] + d, F[i][1] - d); });
      ctx.moveTo(F[1][0] + d, F[1][1] - d); ctx.lineTo(F[2][0] + d, F[2][1] - d); ctx.lineTo(F[3][0] + d, F[3][1] - d); ctx.stroke();
      ctx.setLineDash([5, 5]); ctx.globalAlpha = .5; ctx.beginPath(); ctx.moveTo(...F[0]); ctx.lineTo(F[0][0] + d, F[0][1] - d); ctx.lineTo(F[1][0] + d, F[1][1] - d); ctx.moveTo(F[0][0] + d, F[0][1] - d); ctx.lineTo(F[3][0] + d, F[3][1] - d); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      lab((s === 'cubo' ? 'a' : 'a') + ' = ' + num(a) + ' m', x0 + w / 2, y0 + 22);
      if(s === 'par'){ lab('b = ' + num(b) + ' m', x0 + w + d / 2 + 8, y0 - d / 2 + 4, 'left'); lab('c = ' + num(c) + ' m', x0 - 8, y0 - h / 2, 'right'); }
    } else if(s === 'cil' || s === 'cone'){
      const cx = W / 2, rx = w / 2, ry = Math.max(8, rx * .3), yb = y0 - 10, yt = yb - h;
      ctx.globalAlpha = .15; ctx.beginPath();
      if(s === 'cil'){ ctx.rect(cx - rx, yt, 2 * rx, h); } else { ctx.moveTo(cx - rx, yb); ctx.lineTo(cx, yt); ctx.lineTo(cx + rx, yb); }
      ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, yb, rx, ry, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.ellipse(cx, yb, rx, ry, 0, 0, Math.PI); ctx.stroke();
      ctx.setLineDash([5, 5]); ctx.globalAlpha = .5; ctx.beginPath(); ctx.ellipse(cx, yb, rx, ry, 0, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.beginPath();
      if(s === 'cil'){ ctx.moveTo(cx - rx, yb); ctx.lineTo(cx - rx, yt); ctx.moveTo(cx + rx, yb); ctx.lineTo(cx + rx, yt); ctx.stroke(); ctx.beginPath(); ctx.ellipse(cx, yt, rx, ry, 0, 0, 7); }
      else { ctx.moveTo(cx - rx, yb); ctx.lineTo(cx, yt); ctx.lineTo(cx + rx, yb); }
      ctx.stroke();
      ctx.strokeStyle = red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, yb); ctx.lineTo(cx + rx, yb); ctx.stroke();
      ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(cx, yb); ctx.lineTo(cx, yt); ctx.stroke(); ctx.setLineDash([]);
      lab('r = ' + num(a) + ' m', cx + rx / 2, yb + ry + 20); lab('h = ' + num(c) + ' m', cx + 8, (yb + yt) / 2, 'left');
    } else {
      const cx = W / 2, cy = H / 2, r = w / 2;
      const g = ctx.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, blue);
      ctx.globalAlpha = .45; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      ctx.setLineDash([5, 5]); ctx.globalAlpha = .5; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * .3, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      ctx.strokeStyle = red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
      lab('r = ' + num(a) + ' m', cx + r / 2, cy - 8);
    }
  }
  function update(){
    const L = LABELS[SOL.value];
    [M1, M2, M3].forEach((el, i) => { el.closest('label').style.display = L[i] === '—' ? 'none' : ''; el.closest('label').querySelector('.row').firstChild.textContent = L[i] + ' '; });
    out(M1, M2, M3);
    const c = calc();
    $('rV').textContent = r3(c.V) + ' m³';
    $('rL').textContent = Math.round(c.V * 1000).toLocaleString('pt-BR') + ' L';
    $('rFm').textContent = c.fm;
    $('rAb').textContent = c.Ab == null ? '—' : r3(c.Ab) + ' m²';
    $('tip').textContent = c.fm + ' = ' + r3(c.V) + ' m³, que são ' + Math.round(c.V * 1000).toLocaleString('pt-BR') + ' litros (1 m³ = 1000 L).';
    draw();
  }
  [SOL, M1, M2, M3].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-vol', [
    {st: "Uma caixa-d'água tem forma de paralelepípedo com 2 m de comprimento, 1,5 m de largura e 1 m de altura. Quantos litros ela comporta?", o: ["300 L", "450 L", "1 500 L", "3 000 L", "4 500 L"], c: 3, sim: ['par', 2, 1.5, 1],
     s: ["V = 2 · 1,5 · 1 = 3 m³.", "1 m³ = 1000 L.", "3 m³ = 3 000 L."]},
    {st: "Uma lata cilíndrica tem raio de 5 cm e altura de 10 cm. Qual é o seu volume, aproximadamente? (π ≈ 3,14)", o: ["157 cm³", "314 cm³", "785 cm³", "1 570 cm³", "3 140 cm³"], c: 2,
     s: ["V = π · r² · h.", "V = 3,14 · 25 · 10 = 3,14 · 250.", "V = 785 cm³ (785 mL)."]},
    {st: "Um cone e um cilindro têm a mesma base e a mesma altura. O volume do cone é:", o: ["igual ao do cilindro.", "metade do cilindro.", "um terço do cilindro.", "o dobro do cilindro.", "o triplo do cilindro."], c: 2, sim: ['cone', 1, 1, 2],
     s: ["V(cilindro) = π r² h.", "V(cone) = π r² h / 3.", "Logo o cone tem um terço do volume do cilindro."]},
    {st: "Se a aresta de um cubo dobrar, o seu volume fica:", o: ["2 vezes maior.", "3 vezes maior.", "4 vezes maior.", "6 vezes maior.", "8 vezes maior."], c: 4, sim: ['cubo', 2, 1, 1],
     s: ["V = a³.", "Com aresta 2a: V = (2a)³ = 8a³.", "O volume fica 8 vezes maior."]},
    {st: "Quantos litros cabem num cubo de 50 cm de aresta?", o: ["50 L", "125 L", "250 L", "500 L", "125 000 L"], c: 1, sim: ['cubo', .5, 1, 1],
     s: ["50 cm = 5 dm.", "V = 5³ = 125 dm³.", "1 dm³ = 1 L, então são 125 litros."]}
  ], q => { SOL.value = q[0]; M1.value = q[1]; M2.value = q[2]; M3.value = q[3]; update(); });
}
