{
  const {css, fmt, reduce, canvas, arrow} = FL;
  const $ = id => document.getElementById(id);
  const inF = $('f'), inV = $('v'), inA = $('A'), inDot = $('dot');
  let t = 0, last = performance.now();
  const VIEW = 12; // metros visíveis

  const st = canvas($('cv'), draw);
  const vals = () => { const f = +inF.value, v = +inV.value, A = +inA.value; return {f, v, A, L: v / f, T: 1 / f}; };

  function draw(){
    const {ctx, W, H} = st;
    if(!W) return;
    const p = vals(), ink = css('--ink'), muted = css('--muted'), red = css('--red'), blue = css('--blue'), grid = css('--grid');
    ctx.clearRect(0, 0, W, H);
    const pad = 30, sx = (W - pad * 2) / VIEW, sy = Math.min(sx, (H * .32) / 1.5), cy = H * .52;
    const X = x => pad + x * sx, Y = y => cy - y * sy;

    // grade em metros
    ctx.lineWidth = 1; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
    for(let x = 0; x <= VIEW; x++){
      ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(X(x), 20); ctx.lineTo(X(x), H - 30); ctx.stroke();
      ctx.fillStyle = muted; if(x % 2 === 0) ctx.fillText(x + ' m', X(x), H - 12);
    }
    ctx.strokeStyle = muted; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(pad, cy); ctx.lineTo(W - pad, cy); ctx.stroke(); ctx.setLineDash([]);

    // onda
    const y = x => p.A * Math.sin(2 * Math.PI * (x / p.L - p.f * t));
    ctx.strokeStyle = blue; ctx.lineWidth = 3.5; ctx.beginPath();
    for(let i = 0; i <= 400; i++){ const x = VIEW * i / 400; i ? ctx.lineTo(X(x), Y(y(x))) : ctx.moveTo(X(x), Y(y(x))); }
    ctx.stroke();

    // comprimento de onda entre duas cristas
    const phase = (p.f * t) % 1;
    let xc = (0.25 + phase) * p.L; // primeira crista
    while(xc > p.L) xc -= p.L;
    if(xc + p.L <= VIEW){
      const yt = Y(p.A) - 22;
      ctx.strokeStyle = red; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(xc), yt); ctx.lineTo(X(xc + p.L), yt); ctx.stroke();
      [xc, xc + p.L].forEach(x => { ctx.beginPath(); ctx.moveTo(X(x), yt - 6); ctx.lineTo(X(x), yt + 6); ctx.stroke(); });
      ctx.fillStyle = red; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('λ = ' + fmt(p.L, 2) + ' m', X(xc + p.L / 2), yt - 10);
    }
    // amplitude
    ctx.fillStyle = muted; ctx.font = '13px Inter, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('A = ' + fmt(p.A) + ' m', 8, Y(p.A) + 4);

    // ponto da corda
    if(inDot.checked){
      const xd = 3;
      ctx.fillStyle = red; ctx.beginPath(); ctx.arc(X(xd), Y(y(xd)), 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = red; ctx.globalAlpha = .35; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(xd), Y(p.A)); ctx.lineTo(X(xd), Y(-p.A)); ctx.stroke(); ctx.globalAlpha = 1;
    }
    // sentido de propagação
    arrow(ctx, W - pad - 120, 34, W - pad - 20, 34, ink, 2);
    ctx.fillStyle = ink; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('v = ' + fmt(p.v) + ' m/s', W - pad - 128, 38);
  }

  function readouts(){
    const p = vals();
    [inF, inV, inA].forEach(el => $('o_' + el.id).textContent = fmt(+el.value, el.step < 1 ? 1 : 0) + el.dataset.unit);
    $('rL').textContent = fmt(p.L, 2) + ' m';
    $('rT').textContent = fmt(p.T, 2) + ' s';
    $('rF').textContent = fmt(p.f) + ' Hz';
    $('rV').textContent = fmt(p.v) + ' m/s';
    draw();
  }
  [inF, inV, inA, inDot].forEach(el => el.addEventListener('input', readouts));

  function loop(now){
    t += Math.min(.05, (now - last) / 1000); last = now;
    draw(); requestAnimationFrame(loop);
  }
  readouts();
  if(!reduce) requestAnimationFrame(loop);

  const QS = [
    {st: "Uma onda numa corda tem comprimento de onda de 2 m e frequência de 5 Hz. Qual é a velocidade de propagação dessa onda?",
     o: ["0,4 m/s", "2,5 m/s", "7 m/s", "10 m/s", "20 m/s"], c: 3, sim: {f: 5, v: 10},
     s: ["Use a equação fundamental: v = λ · f.", "v = 2 · 5 = 10 m/s."]},
    {st: "O som se propaga no ar a cerca de 340 m/s. Qual é o comprimento de onda de um som de 170 Hz?",
     o: ["0,5 m", "1 m", "2 m", "170 m", "57800 m"], c: 2,
     s: ["v = λ · f, então λ = v / f.", "λ = 340 / 170 = 2 m."]},
    {st: "A rede elétrica brasileira oscila com frequência de 60 Hz. Qual é o período dessa oscilação, aproximadamente?",
     o: ["0,017 s", "0,06 s", "0,6 s", "1,7 s", "60 s"], c: 0,
     s: ["O período é o inverso da frequência: T = 1 / f.", "T = 1 / 60 ≈ 0,017 s (cerca de 17 milésimos de segundo)."]},
    {st: "Um som produzido no ar entra na água, onde sua velocidade é maior. Ao mudar de meio, o que acontece com a frequência e com o comprimento de onda?",
     o: ["A frequência aumenta e o comprimento de onda não muda.", "A frequência não muda e o comprimento de onda aumenta.", "A frequência não muda e o comprimento de onda diminui.", "Os dois aumentam.", "Os dois diminuem."], c: 1, sim: {f: 1, v: 8},
     s: ["A frequência depende da fonte que gerou a onda, então não muda na troca de meio.", "Como v = λ · f e f é constante, se v aumenta, λ também aumenta."]},
    {st: "Em filmes de ficção, explosões no espaço costumam ser mostradas com muito barulho. Do ponto de vista da física, isso está errado porque:",
     o: ["o som é uma onda mecânica e precisa de um meio para se propagar.", "o som é rápido demais no vácuo para ser ouvido.", "a luz da explosão abafa o som.", "o som só se propaga em sólidos.", "o frio do espaço congela as ondas sonoras."], c: 0,
     s: ["Ondas mecânicas, como o som, precisam de matéria (ar, água, sólido) para se propagar.", "No vácuo não há partículas para vibrar, então o som não chega até ninguém.", "A luz, que é eletromagnética, atravessa o vácuo normalmente."]},
    {st: "Ao aumentar o volume de uma música, sem mudar as notas, qual característica da onda sonora está sendo alterada?",
     o: ["A frequência.", "O período.", "A velocidade.", "A amplitude.", "O comprimento de onda."], c: 3, sim: {f: 1, v: 4, A: 1.5},
     s: ["O volume (intensidade) está ligado à energia transportada pela onda, que depende da amplitude.", "As notas (grave ou agudo) dependem da frequência, que não mudou."]}
  ];
  FL.quiz('fisicalab-ondas', QS, s => {
    inF.value = s.f; inV.value = s.v; if(s.A) inA.value = s.A; readouts();
  });
}
