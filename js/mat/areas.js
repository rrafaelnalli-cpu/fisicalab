{
  const {css, canvas, num, out} = FL;
  const $ = id => document.getElementById(id);
  const FIG = $('fig'), M1 = $('m1'), M2 = $('m2'), M3 = $('m3');
  const PI = 3.14;
  const r2 = x => num(Math.round(x * 100) / 100);
  const st = canvas($('cv'), draw);
  const LABELS = {ret: ['Base b', 'Altura h', '—'], tri: ['Base (cateto) b', 'Altura (cateto) h', '—'], cir: ['Raio r', '—', '—'], tra: ['Base maior B', 'Base menor b', 'Altura h'], los: ['Diagonal maior D', 'Diagonal menor d', '—']};

  function calc(){
    const f = FIG.value, a = +M1.value, b = +M2.value, h = +M3.value;
    switch(f){
      case 'ret': return {A: a * b, P: 2 * (a + b), fm: 'A = b · h', conta: num(a) + ' · ' + num(b)};
      case 'tri': return {A: a * b / 2, P: a + b + Math.hypot(a, b), fm: 'A = b · h / 2', conta: num(a) + ' · ' + num(b) + ' / 2'};
      case 'cir': return {A: PI * a * a, P: 2 * PI * a, fm: 'A = π · r²', conta: '3,14 · ' + num(a) + '²'};
      case 'tra': { const B = Math.max(a, b), sb = Math.min(a, b), lat = Math.hypot((B - sb) / 2, h); return {A: (B + sb) * h / 2, P: B + sb + 2 * lat, fm: 'A = (B + b) · h / 2', conta: '(' + num(B) + ' + ' + num(sb) + ') · ' + num(h) + ' / 2'}; }
      case 'los': return {A: a * b / 2, P: 4 * Math.hypot(a / 2, b / 2), fm: 'A = D · d / 2', conta: num(a) + ' · ' + num(b) + ' / 2'};
    }
  }
  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const f = FIG.value, a = +M1.value, b = +M2.value, h = +M3.value;
    const ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid');
    ctx.clearRect(0, 0, W, H);
    const dims = {ret: [a, b], tri: [a, b], cir: [2 * a, 2 * a], tra: [Math.max(a, b), h], los: [a, b]}[f];
    const s = Math.min((W - 120) / dims[0], (H - 110) / dims[1]);
    const cx = W / 2, cy = H / 2 + 10;
    // malha de 1 m
    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    const x0 = cx - dims[0] * s / 2, y0 = cy - dims[1] * s / 2;
    for(let i = 0; i <= dims[0]; i++){ ctx.beginPath(); ctx.moveTo(x0 + i * s, y0); ctx.lineTo(x0 + i * s, y0 + dims[1] * s); ctx.stroke(); }
    for(let j = 0; j <= dims[1]; j++){ ctx.beginPath(); ctx.moveTo(x0, y0 + j * s); ctx.lineTo(x0 + dims[0] * s, y0 + j * s); ctx.stroke(); }
    ctx.fillStyle = blue; ctx.globalAlpha = .22; ctx.strokeStyle = blue; ctx.lineWidth = 3;
    const shape = () => {
      ctx.beginPath();
      if(f === 'ret') ctx.rect(x0, y0, a * s, b * s);
      if(f === 'tri'){ ctx.moveTo(x0, y0 + b * s); ctx.lineTo(x0 + a * s, y0 + b * s); ctx.lineTo(x0, y0); ctx.closePath(); }
      if(f === 'cir') ctx.arc(cx, cy, a * s, 0, 7);
      if(f === 'tra'){ const B = Math.max(a, b), sb = Math.min(a, b); ctx.moveTo(x0, y0 + h * s); ctx.lineTo(x0 + B * s, y0 + h * s); ctx.lineTo(x0 + (B + sb) / 2 * s, y0); ctx.lineTo(x0 + (B - sb) / 2 * s, y0); ctx.closePath(); }
      if(f === 'los'){ ctx.moveTo(cx - a * s / 2, cy); ctx.lineTo(cx, cy - b * s / 2); ctx.lineTo(cx + a * s / 2, cy); ctx.lineTo(cx, cy + b * s / 2); ctx.closePath(); }
    };
    shape(); ctx.fill(); ctx.globalAlpha = 1; shape(); ctx.stroke();
    // medidas
    ctx.fillStyle = red; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = 'center';
    const lab = (t, x, y) => ctx.fillText(t, x, y);
    if(f === 'ret'){ lab('b = ' + num(a) + ' m', cx, y0 + b * s + 22); ctx.textAlign = 'right'; lab('h = ' + num(b) + ' m', x0 - 8, cy); }
    if(f === 'tri'){ lab('b = ' + num(a) + ' m', x0 + a * s / 2, y0 + b * s + 22); ctx.textAlign = 'right'; lab('h = ' + num(b) + ' m', x0 - 8, y0 + b * s / 2); }
    if(f === 'cir'){ ctx.strokeStyle = red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + a * s, cy); ctx.stroke(); lab('r = ' + num(a) + ' m', cx + a * s / 2, cy - 8); }
    if(f === 'tra'){ const B = Math.max(a, b), sb = Math.min(a, b); lab('B = ' + num(B) + ' m', cx, y0 + h * s + 22); lab('b = ' + num(sb) + ' m', cx, y0 - 10); ctx.strokeStyle = red; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + (B - sb) / 2 * s, y0); ctx.lineTo(x0 + (B - sb) / 2 * s, y0 + h * s); ctx.stroke(); ctx.setLineDash([]); ctx.textAlign = 'right'; lab('h = ' + num(h) + ' m', x0 + (B - sb) / 2 * s - 6, cy); }
    if(f === 'los'){ ctx.strokeStyle = red; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - a * s / 2, cy); ctx.lineTo(cx + a * s / 2, cy); ctx.moveTo(cx, cy - b * s / 2); ctx.lineTo(cx, cy + b * s / 2); ctx.stroke(); ctx.setLineDash([]); lab('D = ' + num(a) + ' m', cx + a * s / 4, cy - 8); ctx.textAlign = 'left'; lab('d = ' + num(b) + ' m', cx + 8, cy - b * s / 4); }
    ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('cada quadradinho = 1 m²', 12, 20);
  }
  function update(){
    const L = LABELS[FIG.value];
    [M1, M2, M3].forEach((el, i) => { el.closest('label').style.display = L[i] === '—' ? 'none' : ''; el.closest('label').querySelector('.row').firstChild.textContent = L[i] + ' '; });
    out(M1, M2, M3);
    const c = calc();
    $('rA').textContent = r2(c.A) + ' m²';
    $('rP').textContent = r2(c.P) + ' m';
    $('rFm').textContent = c.fm;
    $('rU').textContent = Math.round(c.A * 10000).toLocaleString('pt-BR') + ' cm²';
    $('tip').textContent = c.fm + '  →  ' + c.conta + ' = ' + r2(c.A) + ' m². Perímetro: ' + r2(c.P) + ' m.';
    draw();
  }
  [FIG, M1, M2, M3].forEach(el => el.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-areas', [
    {st: "Uma sala retangular mede 5 m por 4 m. Quantos metros quadrados de piso são necessários para cobri-la?", o: ["9 m²", "18 m²", "20 m²", "25 m²", "40 m²"], c: 2, sim: ['ret', 5, 4, 1],
     s: ["Área do retângulo: A = b · h.", "A = 5 · 4 = 20 m²."]},
    {st: "Um terreno triangular tem base de 12 m e altura de 8 m. Qual é a sua área?", o: ["20 m²", "40 m²", "48 m²", "96 m²", "192 m²"], c: 2, sim: ['tri', 12, 8, 1],
     s: ["A = b · h / 2.", "A = 12 · 8 / 2 = 96 / 2 = 48 m²."]},
    {st: "Uma pizza circular tem 40 cm de diâmetro. Qual é a sua área, aproximadamente? (π ≈ 3,14)", o: ["125,6 cm²", "502,4 cm²", "1 256 cm²", "2 512 cm²", "5 024 cm²"], c: 2,
     s: ["O raio é metade do diâmetro: r = 20 cm.", "A = π · r² = 3,14 · 400.", "A = 1 256 cm²."]},
    {st: "Um trapézio tem bases de 10 m e 6 m e altura de 4 m. Qual é a sua área?", o: ["16 m²", "24 m²", "32 m²", "40 m²", "64 m²"], c: 2, sim: ['tra', 10, 6, 4],
     s: ["A = (B + b) · h / 2.", "A = (10 + 6) · 4 / 2 = 16 · 2 = 32 m²."]},
    {st: "Se o lado de um quadrado dobrar, a sua área fica:", o: ["igual.", "2 vezes maior.", "3 vezes maior.", "4 vezes maior.", "8 vezes maior."], c: 3,
     s: ["Área do quadrado: A = ℓ².", "Com lado 2ℓ: A = (2ℓ)² = 4ℓ².", "A área fica 4 vezes maior."]}
  ], q => { FIG.value = q[0]; M1.value = q[1]; M2.value = q[2]; M3.value = q[3]; update(); });
}
