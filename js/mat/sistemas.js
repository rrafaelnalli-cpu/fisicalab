{
  const {css, canvas, num, sig, out} = FL;
  const $ = id => document.getElementById(id);
  const ids = ['a1', 'b1', 'c1', 'a2', 'b2', 'c2'], el = Object.fromEntries(ids.map(i => [i, $(i)]));
  const R = 10;
  const st = canvas($('cv'), draw);
  const r2 = x => Math.round(x * 100) / 100;

  function solve(){
    const v = Object.fromEntries(ids.map(i => [i, +el[i].value]));
    const D = v.a1 * v.b2 - v.a2 * v.b1;
    if(D !== 0) return {...v, type: 'SPD', x: (v.c1 * v.b2 - v.c2 * v.b1) / D, y: (v.a1 * v.c2 - v.a2 * v.c1) / D};
    // paralelas ou coincidentes
    const same = v.a1 * v.c2 === v.a2 * v.c1 && v.b1 * v.c2 === v.b2 * v.c1;
    return {...v, type: same ? 'SPI' : 'SI'};
  }
  const co = k => k === 1 ? '' : k === -1 ? '−' : num(k);
  const eqTxt = (a, b, c) => (a ? co(a) + 'x ' : '') + (b ? (a ? (b < 0 ? '− ' : '+ ') + co(Math.abs(b)) : co(b)) + 'y ' : '') + (!a && !b ? '0 ' : '') + '= ' + num(c);

  function line(ctx, a, b, c, X, Y, xr, yr, col){
    ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.beginPath();
    if(b !== 0){ ctx.moveTo(X(-xr), Y((c - a * -xr) / b)); ctx.lineTo(X(xr), Y((c - a * xr) / b)); }
    else if(a !== 0){ ctx.moveTo(X(c / a), Y(-yr)); ctx.lineTo(X(c / a), Y(yr)); }
    ctx.stroke();
  }
  function draw(){
    const {ctx, W, H} = st; if(!W) return;
    const p = solve(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid'), ok = css('--ok');
    ctx.clearRect(0, 0, W, H);
    const s = Math.min(W, H) / (2 * R), ox = W / 2, oy = H / 2, xr = W / 2 / s, yr = H / 2 / s;
    const X = x => ox + x * s, Y = y => oy - y * s;
    ctx.lineWidth = 1; ctx.font = '11px Inter, sans-serif';
    for(let i = -Math.floor(xr); i <= xr; i++){ ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(X(i), 0); ctx.lineTo(X(i), H); ctx.stroke(); if(i && i % 2 === 0){ ctx.fillStyle = muted; ctx.textAlign = 'center'; ctx.fillText(i, X(i), oy + 14); } }
    for(let i = -Math.floor(yr); i <= yr; i++){ ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(0, Y(i)); ctx.lineTo(W, Y(i)); ctx.stroke(); if(i && i % 2 === 0){ ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.fillText(i, ox - 4, Y(i) + 4); } }
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, H); ctx.stroke();
    line(ctx, p.a1, p.b1, p.c1, X, Y, xr, yr, blue);
    line(ctx, p.a2, p.b2, p.c2, X, Y, xr, yr, red);
    ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillStyle = blue; ctx.fillText('(1) ' + eqTxt(p.a1, p.b1, p.c1), 12, 22);
    ctx.fillStyle = red; ctx.fillText('(2) ' + eqTxt(p.a2, p.b2, p.c2), 12, 42);
    if(p.type === 'SPD' && Math.abs(p.x) < xr && Math.abs(p.y) < yr){
      ctx.fillStyle = ok; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 8, 0, 7); ctx.fill();
      ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.fillText('(' + num(r2(p.x)) + '; ' + num(r2(p.y)) + ')', X(p.x), Y(p.y) - 14);
    }
  }
  function update(){
    out(...Object.values(el));
    const p = solve();
    $('rE1').textContent = eqTxt(p.a1, p.b1, p.c1);
    $('rE2').textContent = eqTxt(p.a2, p.b2, p.c2);
    if(p.type === 'SPD'){
      $('rS').textContent = '(' + num(r2(p.x)) + '; ' + num(r2(p.y)) + ')';
      $('rT').textContent = 'possível e determinado';
      $('tip').textContent = 'As retas se cruzam em um único ponto: x = ' + num(r2(p.x)) + ' e y = ' + num(r2(p.y)) + '. Confira trocando nas duas equações.';
    } else {
      $('rS').textContent = p.type === 'SI' ? 'não tem' : 'infinitas';
      $('rT').textContent = p.type === 'SI' ? 'impossível' : 'indeterminado';
      $('tip').textContent = p.type === 'SI' ? 'As retas são paralelas: nunca se encontram, então o sistema não tem solução.' : 'As duas equações descrevem a mesma reta: qualquer ponto dela é solução.';
    }
    draw();
  }
  Object.values(el).forEach(e => e.addEventListener('input', update));
  update();

  FL.quiz('fisicalab-mat-sist', [
    {st: "Resolva o sistema: x + y = 10 e x − y = 4.", o: ["x = 3 e y = 7", "x = 7 e y = 3", "x = 6 e y = 4", "x = 5 e y = 5", "x = 14 e y = −4"], c: 1, sim: [1, 1, 10, 1, -1, 4],
     s: ["Some as equações: 2x = 14, então x = 7.", "Troque na primeira: 7 + y = 10, então y = 3."]},
    {st: "Numa lanchonete, 2 sanduíches e 1 suco custam R$ 26; 1 sanduíche e 2 sucos custam R$ 22. Qual é o preço do sanduíche?", o: ["R$ 6", "R$ 8", "R$ 10", "R$ 12", "R$ 13"], c: 2, sim: [2, 1, 26, 1, 2, 22],
     s: ["2s + j = 26 e s + 2j = 22.", "Da 1ª: j = 26 − 2s. Na 2ª: s + 2(26 − 2s) = 22 → s + 52 − 4s = 22 → −3s = −30.", "s = R$ 10 (e o suco custa R$ 6)."]},
    {st: "Num sítio há galinhas e coelhos: são 20 cabeças e 56 patas ao todo. Quantos são os coelhos?", o: ["6", "8", "10", "12", "14"], c: 1,
     s: ["g + c = 20 e 2g + 4c = 56.", "Multiplique a 1ª por 2: 2g + 2c = 40. Subtraia da 2ª: 2c = 16.", "c = 8 coelhos (e 12 galinhas)."]},
    {st: "O sistema formado por 2x + y = 3 e 4x + 2y = 10:", o: ["tem solução única.", "tem infinitas soluções.", "não tem solução.", "tem x = 1 e y = 1.", "tem x = 0 e y = 3."], c: 2, sim: [2, 1, 3, 4, 2, 10],
     s: ["A 2ª equação dividida por 2 dá 2x + y = 5.", "Mas a 1ª diz que 2x + y = 3. Não dá para ser 3 e 5 ao mesmo tempo.", "As retas são paralelas: sistema impossível."]},
    {st: "Se 3x + 2y = 12 e x = 2, qual é o valor de y?", o: ["1", "2", "3", "4", "6"], c: 2, sim: [3, 2, 12, 1, 0, 2],
     s: ["Substitua x = 2: 3 · 2 + 2y = 12.", "6 + 2y = 12, então 2y = 6 e y = 3."]}
  ], q => { ids.forEach((id, k) => el[id].value = q[k]); update(); });
}
