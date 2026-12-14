{
  const {css, canvas, frac, num, out} = FL;
  const $ = id => document.getElementById(id);
  const EV = $('ev'), K = $('k');
  let roll = null;
  const st = canvas($('cv'), draw);

  const test = (a, b) => {
    const k = +K.value;
    switch(EV.value){
      case 'soma': return a + b === k;
      case 'maior': return a + b > k;
      case 'iguais': return a === b;
      case 'algum': return a === k || b === k;
    }
  };
  const fav = () => { let n = 0; for(let a = 1; a <= 6; a++) for(let b = 1; b <= 6; b++) if(test(a, b)) n++; return n; };

  function die(ctx, x, y, s, v, col){
    ctx.fillStyle = css('--bg'); ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, s, s, s * .18); ctx.fill(); ctx.stroke();
    const P = {1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]]};
    ctx.fillStyle = col;
    P[v].forEach(([px, py]) => { ctx.beginPath(); ctx.arc(x + px * s, y + py * s, s * .09, 0, 7); ctx.fill(); });
  }
  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid');
    ctx.clearRect(0, 0, W, H);
    const side = W > 640, gs = Math.min(side ? W * .6 : W - 40, H - 60), cell = gs / 7, gx = side ? 30 : (W - gs) / 2, gy = 40;
    ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = muted; ctx.fillText('dado 2 →', gx + cell * 4, gy - 14);
    for(let i = 1; i <= 6; i++){
      ctx.fillStyle = ink; ctx.fillText(i, gx + cell * (i + .5), gy + cell * .6);
      ctx.fillText(i, gx + cell * .5, gy + cell * (i + .6));
    }
    for(let a = 1; a <= 6; a++) for(let b = 1; b <= 6; b++){
      const x = gx + cell * b, y = gy + cell * a, hit = test(a, b);
      ctx.fillStyle = hit ? blue : grid; ctx.globalAlpha = hit ? .85 : 1;
      ctx.fillRect(x + 2, y + 2, cell - 4, cell - 4); ctx.globalAlpha = 1;
      ctx.fillStyle = hit ? '#fff' : muted; ctx.font = '12px Inter, sans-serif';
      ctx.fillText(a + b, x + cell / 2, y + cell / 2 + 4);
      if(roll && roll[0] === a && roll[1] === b){ ctx.strokeStyle = red; ctx.lineWidth = 3; ctx.strokeRect(x + 1, y + 1, cell - 2, cell - 2); }
    }
    ctx.save(); ctx.translate(gx - 8, gy + cell * 4); ctx.rotate(-Math.PI / 2); ctx.fillStyle = muted; ctx.font = '600 13px Inter, sans-serif'; ctx.fillText('dado 1 →', 0, 0); ctx.restore();
    if(roll && side){
      const s = Math.min(90, W * .12), dx = gx + gs + 40;
      die(ctx, dx, gy + 20, s, roll[0], ink); die(ctx, dx + s + 16, gy + 20, s, roll[1], ink);
      ctx.fillStyle = test(...roll) ? css('--ok') : red; ctx.font = '700 16px Inter, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(test(...roll) ? 'Aconteceu!' : 'Não aconteceu', dx, gy + s + 50);
      ctx.fillStyle = muted; ctx.font = '13px Inter, sans-serif'; ctx.fillText('soma ' + (roll[0] + roll[1]), dx, gy + s + 72);
    }
  }
  function update(){
    out(K);
    const f = fav();
    $('rFav').textContent = f;
    $('rTot').textContent = '36';
    $('rP').textContent = f ? frac(f, 36) : '0';
    $('rPc').textContent = num(Math.round(f / 36 * 1000) / 10) + '%';
    K.disabled = EV.value === 'iguais';
    if(EV.value === 'algum' && +K.value > 6) K.value = 6;
    draw();
  }
  [EV, K].forEach(el => el.addEventListener('input', () => { roll = null; update(); }));
  $('roll').addEventListener('click', () => {
    roll = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
    $('tip').textContent = 'Saiu ' + roll[0] + ' e ' + roll[1] + ' (soma ' + (roll[0] + roll[1]) + '). ' + (test(...roll) ? 'O evento aconteceu.' : 'O evento não aconteceu.') + ' A célula com borda vermelha é esse resultado.';
    draw();
  });
  update();

  FL.quiz('fisicalab-mat-prob', [
    {st: "Ao lançar um dado comum, qual é a probabilidade de sair um número par?", o: ["1/6", "1/3", "1/2", "2/3", "5/6"], c: 2,
     s: ["Casos possíveis: 6. Casos favoráveis: 2, 4 e 6 (3 casos).", "P = 3/6 = 1/2."]},
    {st: "Lançando dois dados, qual é a probabilidade de a soma ser 7?", o: ["1/36", "1/12", "1/6", "7/36", "1/2"], c: 2, sim: ['soma', 7],
     s: ["São 36 resultados possíveis.", "Soma 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) → 6 casos.", "P = 6/36 = 1/6."]},
    {st: "Uma urna tem 3 bolas vermelhas e 7 azuis. Tirando uma bola ao acaso, qual é a probabilidade de ela NÃO ser vermelha?", o: ["3/10", "3/7", "1/2", "7/10", "1"], c: 3,
     s: ["P(vermelha) = 3/10.", "P(não vermelha) = 1 − 3/10 = 7/10.", "Ou direto: 7 azuis em 10 bolas."]},
    {st: "Uma moeda é lançada 3 vezes. Qual é a probabilidade de sair cara nas três?", o: ["1/2", "1/3", "1/6", "1/8", "3/8"], c: 3,
     s: ["Os lançamentos são independentes: multiplique.", "1/2 · 1/2 · 1/2 = 1/8."]},
    {st: "Lançando dois dados, qual é a probabilidade de os dois mostrarem o mesmo número?", o: ["1/36", "1/12", "1/6", "1/3", "1/2"], c: 2, sim: ['iguais', 1],
     s: ["Resultados iguais: (1,1), (2,2), …, (6,6) → 6 casos.", "P = 6/36 = 1/6."]}
  ], q => { EV.value = q[0]; K.value = q[1]; roll = null; update(); });
}
