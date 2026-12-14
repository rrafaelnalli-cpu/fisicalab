{
  const $ = id => document.getElementById(id);
  const fmt = (x, d = 1) => x.toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
  const css = (() => {
    const probe = document.createElement('i');
    probe.style.display = 'none';
    document.body.appendChild(probe);
    return v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
  })();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ================= SIMULADOR =================
  const cv = $('cv'), ctx = cv.getContext('2d');
  const inV = $('v0'), inA = $('ang'), inH = $('h0'), inG = $('grav'), inVec = $('vec');
  let W = 0, H = 0;
  let trails = [];          // trajetórias anteriores
  let shot = null;          // lançamento em andamento {p, t, last}

  function params(){
    return {v0: +inV.value, ang: +inA.value, h0: +inH.value, g: +inG.value};
  }
  function physics(p){
    const th = p.ang * Math.PI / 180;
    const vx = p.v0 * Math.cos(th), vy = p.v0 * Math.sin(th);
    const T = (vy + Math.sqrt(vy * vy + 2 * p.g * p.h0)) / p.g;
    const R = vx * T;
    const Hm = p.h0 + vy * vy / (2 * p.g);
    return {vx, vy, T, R, Hm};
  }
  const posAt = (p, f, t) => ({x: f.vx * t, y: p.h0 + f.vy * t - p.g * t * t / 2});

  function niceStep(span){
    const raw = span / 6, e = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / e;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e;
  }

  function size(){
    const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  const cvObserver = new ResizeObserver(size); cvObserver.observe(cv);

  function view(){
    const p = params(), f = physics(p);
    let mx = Math.max(f.R, 5), my = Math.max(f.Hm, p.h0, 3);
    trails.forEach(tr => { mx = Math.max(mx, tr.f.R); my = Math.max(my, tr.f.Hm); });
    const padL = 46, padB = 34, padT = 24, padR = 24;
    const s = Math.min((W - padL - padR) / (mx * 1.08), (H - padB - padT) / (my * 1.15));
    return {s, ox: padL, oy: H - padB, mx, my, padT};
  }

  function arrow(x1, y1, x2, y2, color, w){
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if(L < 3) return;
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10 * Math.cos(a - .4), y2 - 10 * Math.sin(a - .4));
    ctx.lineTo(x2 - 10 * Math.cos(a + .4), y2 - 10 * Math.sin(a + .4));
    ctx.closePath(); ctx.fill();
  }

  function path(p, f, tEnd, vw){
    ctx.beginPath();
    const n = 80;
    for(let k = 0; k <= n; k++){
      const t = tEnd * k / n, q = posAt(p, f, t);
      const X = vw.ox + q.x * vw.s, Y = vw.oy - q.y * vw.s;
      k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
    }
    ctx.stroke();
  }

  function draw(){
    if(!W) return;
    const p = params(), f = physics(p), vw = view();
    const ink = css('--ink'), muted = css('--muted'), grid = css('--grid'), red = css('--red'), blue = css('--blue');
    ctx.clearRect(0, 0, W, H);

    // grade em metros
    const step = niceStep(Math.max(vw.mx, vw.my));
    ctx.font = '12px Inter, sans-serif'; ctx.lineWidth = 1;
    for(let x = 0; vw.ox + x * vw.s < W; x += step){
      const X = vw.ox + x * vw.s;
      ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(X, vw.padT / 2); ctx.lineTo(X, vw.oy); ctx.stroke();
      ctx.fillStyle = muted; ctx.textAlign = 'center'; ctx.fillText(fmt(x, step < 1 ? 1 : 0), X, vw.oy + 18);
    }
    for(let y = step; vw.oy - y * vw.s > 0; y += step){
      const Y = vw.oy - y * vw.s;
      ctx.strokeStyle = grid; ctx.beginPath(); ctx.moveTo(vw.ox, Y); ctx.lineTo(W, Y); ctx.stroke();
      ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.fillText(fmt(y, step < 1 ? 1 : 0), vw.ox - 8, Y + 4);
    }
    ctx.textAlign = 'left'; ctx.fillStyle = muted; ctx.fillText('m', W - 20, vw.oy + 18);
    ctx.strokeStyle = ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, vw.oy); ctx.lineTo(W, vw.oy); ctx.stroke();

    // plataforma
    if(p.h0 > 0){
      ctx.fillStyle = css('--paper'); ctx.strokeStyle = muted; ctx.lineWidth = 1;
      ctx.fillRect(vw.ox - 22, vw.oy - p.h0 * vw.s, 22, p.h0 * vw.s);
      ctx.strokeRect(vw.ox - 22, vw.oy - p.h0 * vw.s, 22, p.h0 * vw.s);
    }

    // rastros antigos
    trails.forEach((tr, i) => {
      ctx.globalAlpha = .25 + .15 * i / Math.max(1, trails.length);
      ctx.strokeStyle = blue; ctx.lineWidth = 2; ctx.setLineDash([]);
      path(tr.p, tr.f, tr.f.T, vw);
      ctx.globalAlpha = 1;
      ctx.fillStyle = muted; ctx.font = '12px Inter, sans-serif'; ctx.textAlign = 'center';
      const top = posAt(tr.p, tr.f, tr.f.vy / tr.p.g);
      if(tr.f.vy > 0) ctx.fillText(tr.p.ang + '°', vw.ox + top.x * vw.s, vw.oy - top.y * vw.s - 8);
    });

    // previsão
    ctx.strokeStyle = red; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]); ctx.globalAlpha = shot ? .35 : .8;
    path(p, f, f.T, vw);
    ctx.setLineDash([]); ctx.globalAlpha = 1;

    // marcas de altura máxima e alcance
    if(!shot){
      const tTop = Math.max(0, f.vy / p.g), top = posAt(p, f, tTop);
      ctx.fillStyle = red; ctx.font = '600 13px Inter, sans-serif'; ctx.textAlign = 'center';
      if(f.vy > 0.5) ctx.fillText('H = ' + fmt(f.Hm) + ' m', vw.ox + top.x * vw.s, vw.oy - top.y * vw.s - 10);
      ctx.fillText('A = ' + fmt(f.R) + ' m', Math.min(W - 50, vw.ox + f.R * vw.s), vw.oy - 8);
    }

    // bola e vetores
    const t = shot ? shot.t : 0;
    const q = posAt(p, f, t);
    const bx = vw.ox + q.x * vw.s, by = vw.oy - q.y * vw.s;
    if(shot){
      ctx.strokeStyle = red; ctx.lineWidth = 3; path(p, f, t, vw);
    }
    if(inVec.checked){
      const k = Math.min(3, 70 / Math.max(p.v0, 1));
      const vyt = f.vy - p.g * t;
      arrow(bx, by, bx + f.vx * k, by, blue, 2.5);
      arrow(bx, by, bx, by - vyt * k, red, 2.5);
      arrow(bx, by, bx + f.vx * k, by - vyt * k, ink, 1.5);
      ctx.font = '600 12px Inter, sans-serif'; ctx.textAlign = 'left';
      ctx.fillStyle = blue; ctx.fillText('vx', bx + f.vx * k + 6, by + 4);
      ctx.fillStyle = red; ctx.fillText('vy', bx + 6, by - vyt * k + (vyt > 0 ? -4 : 14));
    }
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
  }

  function readouts(){
    const p = params(), f = physics(p);
    $('oV').textContent = p.v0 + ' m/s';
    $('oA').textContent = p.ang + '°';
    $('oH').textContent = fmt(p.h0, p.h0 % 1 ? 2 : 0) + ' m';
    $('rR').textContent = fmt(f.R) + ' m';
    $('rH').textContent = fmt(f.Hm) + ' m';
    $('rT').textContent = fmt(f.T, 2) + ' s';
    $('rV').textContent = fmt(f.vx) + ' · ' + fmt(f.vy);
    let tip = 'Dica: lance com 30° e depois com 60°. O alcance é o mesmo!';
    if(p.ang === 45 && p.h0 === 0) tip = 'Com 45° e sem altura inicial você tem o maior alcance possível para essa velocidade.';
    else if(p.ang === 90) tip = 'Com 90° o lançamento é vertical: a bola sobe e cai no mesmo lugar, alcance zero.';
    else if(p.ang === 0 && p.h0 > 0) tip = 'Ângulo 0° com altura: é um lançamento horizontal. O tempo de queda só depende da altura.';
    else if(p.h0 > 0) tip = 'Com altura inicial, o ângulo de maior alcance fica um pouco abaixo de 45°. Teste!';
    else if(+inG.value !== 10) tip = 'Gravidade menor, voo mais longo: na Lua o mesmo chute vai cerca de 6 vezes mais longe.';
    $('tip').textContent = tip;
  }

  function onChange(){
    shot = null;
    readouts(); draw();
  }
  [inV, inA, inH, inG, inVec].forEach(el => el.addEventListener('input', onChange));

  function fire(){
    const p = params(), f = physics(p);
    if(reduce){
      trails.push({p, f}); if(trails.length > 4) trails.shift();
      draw(); return;
    }
    const rate = Math.max(1, f.T / 3);
    shot = {t: 0, last: performance.now()};
    const loop = now => {
      if(!shot) return;
      shot.t += (now - shot.last) / 1000 * rate; shot.last = now;
      if(shot.t >= f.T){
        shot = null;
        trails.push({p, f}); if(trails.length > 4) trails.shift();
        draw(); return;
      }
      draw(); requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  $('fire').addEventListener('click', fire);
  $('clear').addEventListener('click', () => { trails = []; shot = null; draw(); });

  function setSim(s){
    inV.value = s.v0; inA.value = s.ang; inH.value = s.h0 || 0;
    if(s.g) inG.value = s.g; else inG.value = '10';
    onChange();
    $('simulador').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
    setTimeout(fire, reduce ? 0 : 500);
  }

  readouts();

  // ================= QUESTÕES =================
  const QS = [
    {st: "Em uma partida de futebol, um goleiro chuta a bola a partir do chão com velocidade de 20 m/s, formando 30° com a horizontal. Desprezando a resistência do ar, a que distância do ponto de partida a bola toca o chão pela primeira vez? (Use sen 60° ≈ 0,866.)",
     o: ["17,3 m", "20,0 m", "34,6 m", "40,0 m", "69,3 m"], c: 2, sim: {v0: 20, ang: 30},
     s: ["O alcance é A = v₀² · sen(2θ) / g.", "Com θ = 30°, temos 2θ = 60° e sen 60° ≈ 0,866.", "A = 20² · 0,866 / 10 = 400 · 0,866 / 10 ≈ 34,6 m."]},
    {st: "Um estudante quer lançar uma bolinha de papel o mais longe possível, sempre com a mesma velocidade e a partir da altura do chão. Desprezando o ar, qual ângulo de lançamento ele deve escolher?",
     o: ["30°", "45°", "60°", "75°", "90°"], c: 1, sim: {v0: 20, ang: 45},
     s: ["Na fórmula A = v₀² · sen(2θ) / g, só sen(2θ) depende do ângulo.", "O maior valor do seno é 1, que acontece quando 2θ = 90°.", "Logo θ = 45° dá o maior alcance."]},
    {st: "Um projétil é lançado do solo com velocidade de 30 m/s, a 30° da horizontal. Qual é a altura máxima atingida por ele?",
     o: ["5,6 m", "11,25 m", "22,5 m", "33,75 m", "45 m"], c: 1, sim: {v0: 30, ang: 30},
     s: ["A componente vertical inicial é v₀y = 30 · sen 30° = 30 · 0,5 = 15 m/s.", "No topo, a velocidade vertical é zero, então H = v₀y² / (2g).", "H = 15² / 20 = 225 / 20 = 11,25 m."]},
    {st: "Uma bola é lançada do chão com velocidade de 40 m/s a 30° com a horizontal e volta ao chão no mesmo nível. Quanto tempo ela fica no ar?",
     o: ["2 s", "3 s", "4 s", "6 s", "8 s"], c: 2, sim: {v0: 40, ang: 30},
     s: ["v₀y = 40 · sen 30° = 20 m/s.", "O tempo de subida é v₀y / g = 20 / 10 = 2 s.", "A descida leva o mesmo tempo, então t = 2 · 2 = 4 s."]},
    {st: "Uma pedra é lançada com velocidade de 20 m/s, formando 60° com a horizontal. No ponto mais alto da trajetória, a velocidade e a aceleração da pedra são, respectivamente:",
     o: ["nula e nula.", "nula e 10 m/s² para baixo.", "10 m/s na horizontal e 10 m/s² para baixo.", "10 m/s na horizontal e nula.", "20 m/s na horizontal e 10 m/s² para baixo."], c: 2, sim: {v0: 20, ang: 60},
     s: ["No topo, só a componente vertical da velocidade é zero.", "Sobra a horizontal: vₓ = 20 · cos 60° = 20 · 0,5 = 10 m/s.", "A aceleração é a gravidade o tempo todo: 10 m/s² para baixo, inclusive no topo."]},
    {st: "Duas bolas idênticas são chutadas do chão com a mesma velocidade inicial: a bola A a 30° e a bola B a 60° com a horizontal. Desprezando o ar, é correto afirmar que:",
     o: ["A vai mais longe e sobe mais.", "B vai mais longe e sobe mais.", "as duas têm o mesmo alcance, mas B sobe mais e fica mais tempo no ar.", "as duas têm o mesmo alcance e a mesma altura máxima.", "as duas ficam o mesmo tempo no ar."], c: 2, sim: {v0: 25, ang: 60},
     s: ["sen(2 · 30°) = sen 60° e sen(2 · 60°) = sen 120° = sen 60°. Os alcances são iguais.", "A bola B tem v₀y maior (v₀ · sen 60° > v₀ · sen 30°).", "Com v₀y maior, B sobe mais e demora mais para voltar."]},
    {st: "Uma bolinha rola sobre uma mesa de 1,25 m de altura e sai pela borda com velocidade horizontal de 2 m/s. A que distância horizontal da borda ela atinge o chão?",
     o: ["0,5 m", "1,0 m", "1,25 m", "2,0 m", "2,5 m"], c: 1, sim: {v0: 2, ang: 0, h0: 1.25},
     s: ["Na vertical, ela parte do repouso: h = g t² / 2, então 1,25 = 5 t².", "t² = 0,25, logo t = 0,5 s.", "Na horizontal: x = vₓ · t = 2 · 0,5 = 1,0 m."]},
    {st: "Em um salto em distância, um atleta deixa o chão com velocidade de 10 m/s, a 45° da horizontal. Tratando o atleta como um ponto e desprezando o ar, qual é o alcance do salto?",
     o: ["5,0 m", "7,1 m", "10,0 m", "14,1 m", "20,0 m"], c: 2, sim: {v0: 10, ang: 45},
     s: ["A = v₀² · sen(2θ) / g.", "Com θ = 45°, sen 90° = 1.", "A = 10² · 1 / 10 = 10 m."]}
  ];
  const KEY = 'fisicalab-lancamento';
  const load = () => { try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } };
  const save = a => { try{ localStorage.setItem(KEY, JSON.stringify(a)); }catch(e){} };
  let ans = load();

  function renderQs(){
    $('qs').innerHTML = QS.map((q, i) => `
      <article class="q" data-i="${i}">
        <div class="n">Questão ${i + 1}</div>
        <p class="st"></p>
        <div class="opts">${q.o.map((o, j) => `<button class="opt" data-j="${j}"><b>${'ABCDE'[j]}</b><span></span></button>`).join('')}</div>
        <div class="sol"><p class="verdict"></p><ol>${q.s.map(() => '<li></li>').join('')}</ol></div>
        <div class="tools"><button class="linkbtn" data-sim="${i}">Ver no simulador →</button></div>
      </article>`).join('');
    document.querySelectorAll('.q').forEach(el => {
      const q = QS[+el.dataset.i];
      el.querySelector('.st').textContent = q.st;
      el.querySelectorAll('.opt span').forEach((s, j) => s.textContent = q.o[j]);
      el.querySelectorAll('.sol li').forEach((li, j) => li.textContent = q.s[j]);
    });
    paint();
  }

  function paint(){
    let ok = 0, done = 0;
    document.querySelectorAll('.q').forEach(el => {
      const i = +el.dataset.i, q = QS[i], a = ans[i];
      const opts = el.querySelectorAll('.opt');
      opts.forEach((b, j) => {
        b.classList.remove('ok', 'bad');
        b.disabled = a != null;
        if(a != null){
          if(j === q.c) b.classList.add('ok');
          else if(j === a) b.classList.add('bad');
        }
      });
      const sol = el.querySelector('.sol'), v = el.querySelector('.verdict');
      sol.classList.toggle('show', a != null);
      if(a != null){
        done++;
        if(a === q.c){ ok++; v.textContent = 'Acertou!'; v.className = 'verdict ok'; }
        else { v.textContent = 'Não foi dessa vez. A resposta é ' + 'ABCDE'[q.c] + '.'; v.className = 'verdict bad'; }
      }
    });
    $('sOk').textContent = ok;
    $('sDone').textContent = done + '/' + QS.length;
    $('qbar').style.width = (done / QS.length * 100) + '%';
  }

  $('qs').addEventListener('click', e => {
    const b = e.target.closest('.opt');
    if(b && !b.disabled){
      const i = +b.closest('.q').dataset.i;
      ans[i] = +b.dataset.j; save(ans); paint();
      return;
    }
    const s = e.target.closest('[data-sim]');
    if(s) setSim(QS[+s.dataset.sim].sim);
  });
  $('resetQ').addEventListener('click', () => { ans = {}; save(ans); paint(); $('questoes').scrollIntoView(); });

  renderQs();
}
