{
  const {css, fmt, canvas, arrow} = FL;
  const $ = id => document.getElementById(id);
  const Q1 = $('q1'), Q2 = $('q2'), D = $('d'), FIELD = $('field');
  const K = 9e9;
  const st = canvas($('cv'), draw);
  const calc = () => { const q1 = +Q1.value, q2 = +Q2.value, d = +D.value; return {q1, q2, d, F: K * Math.abs(q1 * 1e-6) * Math.abs(q2 * 1e-6) / (d * d)}; };
  const sci = x => { if(x === 0) return '0'; const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return (e >= -1 && e <= 3) ? fmt(x, x < 10 ? 2 : 1) : fmt(m, 2) + ' × 10' + String(e).replace('-', '⁻').replace(/\d/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); };

  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const c = calc(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid');
    ctx.clearRect(0, 0, W, H);
    const cy = H / 2, span = (W - 160) * (c.d / 1), x1 = W / 2 - span / 2, x2 = W / 2 + span / 2;
    const charges = [[x1, c.q1], [x2, c.q2]];
    // linhas de campo (traçadas numericamente)
    if(FIELD.checked){
      ctx.strokeStyle = muted; ctx.globalAlpha = .45; ctx.lineWidth = 1.2;
      const E = (x, y) => { let ex = 0, ey = 0; for(const [cx, q] of charges){ const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy, r = Math.sqrt(r2); if(r < 1) continue; ex += q * dx / (r2 * r); ey += q * dy / (r2 * r); } return [ex, ey]; };
      for(const [cx, q] of charges){
        if(q === 0) continue;
        for(let k = 0; k < 16; k++){
          const ang = k / 16 * Math.PI * 2; let x = cx + 20 * Math.cos(ang), y = cy + 20 * Math.sin(ang);
          ctx.beginPath(); ctx.moveTo(x, y);
          for(let i = 0; i < 400; i++){
            let [ex, ey] = E(x, y); const m = Math.hypot(ex, ey); if(!m) break;
            const sgn = q > 0 ? 1 : -1; x += sgn * 4 * ex / m; y += sgn * 4 * ey / m;
            if(x < 0 || x > W || y < 0 || y > H) break;
            if(charges.some(([ox, oq]) => oq !== 0 && Math.hypot(x - ox, y - cy) < 16)) break;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    // régua de distância
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1, H - 40); ctx.lineTo(x2, H - 40); ctx.stroke();
    [x1, x2].forEach(x => { ctx.beginPath(); ctx.moveTo(x, H - 46); ctx.lineTo(x, H - 34); ctx.stroke(); });
    ctx.fillStyle = ink; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('d = ' + fmt(c.d, 2) + ' m', W / 2, H - 20);
    // setas de força
    const attract = c.q1 * c.q2 < 0, L = c.F > 0 ? Math.min(110, 24 + Math.log10(1 + c.F) * 22) : 0;
    if(c.F > 0){
      const s1 = attract ? 1 : -1;
      arrow(ctx, x1 + s1 * 24, cy, x1 + s1 * (24 + L), cy, ink, 3);
      arrow(ctx, x2 - s1 * 24, cy, x2 - s1 * (24 + L), cy, ink, 3);
      ctx.fillStyle = ink; ctx.font = '600 13px Inter, sans-serif';
      ctx.fillText('F = ' + sci(c.F) + ' N', W / 2, cy - 44);
    }
    // cargas
    charges.forEach(([x, q], i) => {
      ctx.fillStyle = q > 0 ? red : q < 0 ? blue : muted;
      ctx.beginPath(); ctx.arc(x, cy, 20, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 20px Inter, sans-serif'; ctx.fillText(q > 0 ? '+' : q < 0 ? '−' : '0', x, cy + 7);
      ctx.fillStyle = ink; ctx.font = '600 13px Inter, sans-serif'; ctx.fillText('q' + (i ? '₂' : '₁') + ' = ' + q + ' μC', x, cy + 42);
    });
  }
  function readouts(){
    const c = calc();
    $('o_q1').textContent = c.q1 + ' μC'; $('o_q2').textContent = c.q2 + ' μC'; $('o_d').textContent = fmt(c.d, 2) + ' m';
    $('rF').textContent = sci(c.F) + ' N';
    $('rTp').textContent = c.F === 0 ? 'nenhuma' : c.q1 * c.q2 > 0 ? 'repulsão' : 'atração';
    $('rD').textContent = fmt(c.d, 2) + ' m';
    $('rF2').textContent = sci(c.F / 4) + ' N';
    $('tip').textContent = c.F === 0 ? 'Uma carga é zero: não há força elétrica entre elas.'
      : (c.q1 * c.q2 > 0 ? 'Sinais iguais: as cargas se empurram. ' : 'Sinais opostos: as cargas se puxam. ') + 'Pela 3ª lei de Newton, as duas forças têm o mesmo valor, mesmo com cargas diferentes.';
    draw();
  }
  [Q1, Q2, D, FIELD].forEach(el => el.addEventListener('input', readouts));
  readouts();

  FL.quiz('fisicalab-eletrostatica', [
    {st: "Duas cargas de 2 μC cada estão a 0,3 m uma da outra, no vácuo. Qual é o valor da força elétrica entre elas? (k = 9 × 10⁹ N·m²/C²)", o: ["0,04 N", "0,12 N", "0,4 N", "1,2 N", "4 N"], c: 2, sim: [2, 2, .3],
     s: ["F = k · q₁ · q₂ / d².", "F = 9 × 10⁹ · (2 × 10⁻⁶) · (2 × 10⁻⁶) / 0,09.", "F = 9 × 10⁹ · 4 × 10⁻¹² / 0,09 = 0,036 / 0,09 = 0,4 N."]},
    {st: "Se a distância entre duas cargas for dobrada, a força elétrica entre elas fica:", o: ["2 vezes maior.", "4 vezes maior.", "igual.", "2 vezes menor.", "4 vezes menor."], c: 4, sim: [4, -3, .6],
     s: ["A força é inversamente proporcional ao quadrado da distância.", "Dobrar d faz d² ficar 4 vezes maior.", "Logo a força fica 4 vezes menor."]},
    {st: "Uma carga positiva e uma carga negativa são colocadas próximas uma da outra. Elas vão:", o: ["se repelir.", "se atrair.", "ficar paradas sem força.", "trocar de sinal.", "se atrair só se forem iguais em valor."], c: 1, sim: [5, -5, .4],
     s: ["Cargas de sinais opostos se atraem.", "Isso vale para quaisquer valores, não precisam ser iguais."]},
    {st: "Ao esfregar um balão no cabelo, o balão fica negativo e passa a grudar na parede. Na eletrização por atrito, os dois corpos ficam com:", o: ["cargas de mesmo sinal.", "cargas de sinais opostos.", "carga zero.", "cargas iguais ao do planeta.", "só cargas positivas."], c: 1,
     s: ["No atrito, elétrons passam de um corpo para o outro.", "Quem ganha elétrons fica negativo; quem perde fica positivo.", "Por isso os dois terminam com cargas de sinais opostos (e de mesmo valor)."]},
    {st: "Dois corpos condutores idênticos, um com carga +6 μC e outro com −2 μC, são encostados e depois separados. Qual é a carga final de cada um?", o: ["+6 μC e −2 μC", "+4 μC e +4 μC", "+2 μC e +2 μC", "+3 μC e −1 μC", "0 e 0"], c: 2,
     s: ["A carga total se conserva: +6 + (−2) = +4 μC.", "Como os corpos são idênticos, a carga se divide igualmente.", "Cada um fica com +2 μC."]},
    {st: "Uma carga q₁ = 8 μC e uma carga q₂ = 2 μC se repelem. Comparando a força que q₁ faz em q₂ com a que q₂ faz em q₁:", o: ["a de q₁ é 4 vezes maior.", "a de q₂ é 4 vezes maior.", "têm o mesmo valor e sentidos opostos.", "têm o mesmo sentido.", "só q₁ faz força."], c: 2, sim: [8, 2, .5],
     s: ["As duas forças formam um par de ação e reação (3ª lei de Newton).", "A fórmula de Coulomb usa o produto q₁ · q₂, que é o mesmo para as duas.", "Logo os valores são iguais e os sentidos, opostos."]}
  ], q => { Q1.value = q[0]; Q2.value = q[1]; D.value = q[2]; readouts(); });
}
