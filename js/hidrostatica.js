{
  const {css, fmt, reduce, canvas, arrow} = FL;
  const $ = id => document.getElementById(id);
  const inR = $('rho'), inL = $('liq');
  const g = 10, V = 0.001; // 1 litro
  let yCur = null; // fração de afundamento atual (0 = topo da água, para animar)

  const st = canvas($('cv'), draw);
  function calc(){
    const r = +inR.value, rl = +inL.value;
    const P = r * V * g, Emax = rl * V * g;
    const floats = r < rl;
    const frac = floats ? r / rl : 1;
    return {r, rl, P, Emax, floats, frac, E: rl * V * g * frac, equal: Math.abs(r - rl) < 1};
  }

  function liquidColor(rl){
    if(rl > 5000) return ['#b8bec6', '#6f7781'];
    if(rl < 900) return ['#f3d27a', '#c99a1f'];
    return [css('--blue'), css('--blue')];
  }

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const c = calc(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), green = css('--ok'), paper = css('--paper');
    ctx.clearRect(0, 0, W, H);
    const tx0 = W * .12, tx1 = W * .88, ty0 = 30, ty1 = H - 24, wl = ty0 + (ty1 - ty0) * .42;
    const S = Math.min(130, (tx1 - tx0) * .4, (ty1 - ty0) * .32);
    // posição-alvo do bloco (topo do bloco)
    const target = c.floats ? wl - S * (1 - c.frac) : ty1 - S;
    if(yCur == null || reduce) yCur = target;
    // líquido
    const [lc] = liquidColor(c.rl);
    ctx.fillStyle = lc; ctx.globalAlpha = .22; ctx.fillRect(tx0, wl, tx1 - tx0, ty1 - wl); ctx.globalAlpha = 1;
    ctx.strokeStyle = lc; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx0, wl); ctx.lineTo(tx1, wl); ctx.stroke();
    // tanque
    ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(tx0, ty1); ctx.lineTo(tx1, ty1); ctx.lineTo(tx1, ty0); ctx.stroke();
    // bloco
    const bx = (tx0 + tx1) / 2 - S / 2;
    ctx.fillStyle = c.r > 5000 ? '#5b6470' : c.r > 1000 ? '#8a6d4b' : '#c9a36b';
    ctx.fillRect(bx, yCur, S, S);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.strokeRect(bx, yCur, S, S);
    ctx.fillStyle = '#fff'; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(fmt(c.r, 0) + ' kg/m³', bx + S / 2, yCur + S / 2 + 4);
    // forças
    const k = 120 / Math.max(c.P, c.Emax);
    const cx = bx + S / 2;
    const subFrac = Math.max(0, Math.min(1, (yCur + S - wl) / S));
    const Enow = c.rl * V * g * subFrac;
    arrow(ctx, cx, yCur + S, cx, yCur + S + c.P * k, red, 3.5);
    if(Enow > .01) arrow(ctx, cx, yCur, cx, yCur - Enow * k, green, 3.5);
    ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = red; ctx.fillText('P = ' + fmt(c.P, 1) + ' N', cx + 10, Math.min(yCur + S + c.P * k, ty1 - 6));
    ctx.fillStyle = green; ctx.fillText('E = ' + fmt(Enow, 1) + ' N', cx + 10, Math.max(yCur - Enow * k + 12, 16));
    ctx.fillStyle = muted; ctx.textAlign = 'left'; ctx.font = '13px Inter, sans-serif';
    ctx.fillText(inL.options[inL.selectedIndex].text.split(' (')[0], tx0 + 8, wl + 20);
    // animação até o equilíbrio
    if(Math.abs(yCur - target) > .5){ yCur += (target - yCur) * .12; requestAnimationFrame(draw); }
  }

  function readouts(){
    const c = calc();
    $('o_rho').textContent = fmt(c.r, 0) + ' kg/m³';
    $('rP').textContent = fmt(c.P, 1) + ' N';
    $('rE').textContent = fmt(c.Emax, 1) + ' N';
    $('rFr').textContent = c.floats ? fmt(c.frac * 100, 0) + '%' : '100%';
    $('rS').textContent = c.equal ? 'equilíbrio' : c.floats ? 'flutua' : 'afunda';
    $('tip').textContent = c.floats
      ? 'O objeto é menos denso que o líquido: flutua com ' + fmt(c.frac * 100, 0) + '% do volume submerso (' + fmt(c.r, 0) + ' ÷ ' + fmt(c.rl, 0) + ').'
      : 'Mesmo totalmente submerso, o empuxo máximo (' + fmt(c.Emax, 1) + ' N) é menor que o peso (' + fmt(c.P, 1) + ' N): afunda.';
    draw();
  }
  inR.addEventListener('input', readouts);
  inL.addEventListener('input', readouts);
  document.querySelectorAll('[data-rho]').forEach(b => b.addEventListener('click', () => { inR.value = b.dataset.rho; readouts(); }));
  readouts();

  const QS = [
    {st: "Um objeto tem massa de 200 g e volume de 250 cm³. Qual é a sua densidade?",
     o: ["0,8 g/cm³", "1,25 g/cm³", "50 g/cm³", "450 g/cm³", "50 000 g/cm³"], c: 0, sim: {rho: 800, liq: '1000'},
     s: ["d = m / V.", "d = 200 / 250 = 0,8 g/cm³.", "Como é menor que 1 g/cm³, ele flutuaria na água."]},
    {st: "Um objeto de 2 litros está totalmente mergulhado em água. Qual é o empuxo que a água exerce sobre ele?",
     o: ["2 N", "10 N", "20 N", "200 N", "2000 N"], c: 2,
     s: ["E = d_líquido · V_submerso · g.", "V = 2 L = 0,002 m³ e d = 1000 kg/m³.", "E = 1000 · 0,002 · 10 = 20 N (o peso de 2 kg de água)."]},
    {st: "A densidade do gelo é cerca de 0,92 g/cm³. Que fração de um iceberg fica abaixo da superfície da água (densidade 1 g/cm³)?",
     o: ["8%", "50%", "80%", "92%", "100%"], c: 3, sim: {rho: 920, liq: '1000'},
     s: ["Um corpo que flutua tem fração submersa = d_objeto / d_líquido.", "0,92 / 1 = 0,92, ou seja, 92% fica submerso.", "Daí a expressão \"ponta do iceberg\": só 8% aparece."]},
    {st: "Um mergulhador desce 10 m abaixo da superfície do mar. Aproximadamente, quanto a pressão sobre ele aumenta em relação à superfície?",
     o: ["1 × 10³ Pa", "1 × 10⁴ Pa", "1 × 10⁵ Pa", "1 × 10⁶ Pa", "Não aumenta"], c: 2,
     s: ["Pressão hidrostática: Δp = d · g · h.", "Δp = 1000 · 10 · 10 = 100 000 Pa = 1 × 10⁵ Pa.", "Isso é cerca de 1 atmosfera a mais."]},
    {st: "O aço é cerca de 8 vezes mais denso que a água, mas um navio de aço flutua. Isso acontece porque:",
     o: ["o aço do navio é especial e menos denso.", "a água do mar é mais densa que o aço.", "o casco oco tem muito ar, e a densidade média do navio fica menor que a da água.", "o motor empurra o navio para cima.", "o empuxo não depende do volume."], c: 2,
     s: ["O que importa é a densidade média: massa total dividida pelo volume total.", "O casco é oco e cheio de ar, então o volume é enorme para a massa que tem.", "Assim o navio desloca água suficiente para gerar empuxo igual ao seu peso."]},
    {st: "Numa prensa hidráulica, aplica-se 100 N no êmbolo menor, de área 10 cm². Qual força aparece no êmbolo maior, de área 200 cm²?",
     o: ["5 N", "100 N", "200 N", "2000 N", "20 000 N"], c: 3,
     s: ["Princípio de Pascal: F₁ / A₁ = F₂ / A₂.", "100 / 10 = F₂ / 200.", "F₂ = 2000 N. A força é multiplicada 20 vezes."]}
  ];
  FL.quiz('fisicalab-hidrostatica', QS, q => { inR.value = q.rho; inL.value = q.liq; readouts(); });
}
