// Funções compartilhadas pelos módulos do FísicaLab
window.FL = (() => {
  // lê uma cor do tema já resolvida (funciona com light-dark())
  const probe = document.createElement('i');
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const css = v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };

  const fmt = (x, d = 1) => x.toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ajusta o canvas ao tamanho real e chama draw(ctx, W, H) quando muda
  function canvas(cv, draw){
    const ctx = cv.getContext('2d');
    const st = {ctx, W: 0, H: 0};
    function size(){
      const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
      st.W = r.width; st.H = r.height;
      cv.width = st.W * dpr; cv.height = st.H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    const ro = new ResizeObserver(size); ro.observe(cv);
    return st;
  }

  function arrow(ctx, x1, y1, x2, y2, color, w = 2.5){
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if(L < 3) return;
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10 * Math.cos(a - .4), y2 - 10 * Math.sin(a - .4));
    ctx.lineTo(x2 - 10 * Math.cos(a + .4), y2 - 10 * Math.sin(a + .4));
    ctx.closePath(); ctx.fill();
  }

  // ---- questões ----
  // QS: [{st, o:[5 opções], c: índice certo, s:[passos], sim:{...}}]
  function quiz(key, QS, setSim){
    const box = document.getElementById('qs');
    const load = () => { try{ return JSON.parse(localStorage.getItem(key)) || {}; }catch(e){ return {}; } };
    const save = a => { try{ localStorage.setItem(key, JSON.stringify(a)); }catch(e){} };
    let ans = load();
    box.innerHTML = QS.map((q, i) => `
      <article class="q" data-i="${i}">
        <div class="n">Questão ${i + 1}</div>
        <p class="st"></p>
        <div class="opts">${q.o.map((o, j) => `<button class="opt" data-j="${j}"><b>${'ABCDE'[j]}</b><span></span></button>`).join('')}</div>
        <div class="sol"><p class="verdict"></p><ol>${q.s.map(() => '<li></li>').join('')}</ol></div>
        ${q.sim && setSim ? `<div class="tools"><button class="linkbtn" data-sim="${i}">Ver no simulador →</button></div>` : ''}
      </article>`).join('');
    box.querySelectorAll('.q').forEach(el => {
      const q = QS[+el.dataset.i];
      el.querySelector('.st').textContent = q.st;
      el.querySelectorAll('.opt span').forEach((s, j) => s.textContent = q.o[j]);
      el.querySelectorAll('.sol li').forEach((li, j) => li.textContent = q.s[j]);
    });
    function paint(){
      let ok = 0, done = 0;
      box.querySelectorAll('.q').forEach(el => {
        const i = +el.dataset.i, q = QS[i], a = ans[i];
        el.querySelectorAll('.opt').forEach((b, j) => {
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
      document.getElementById('sOk').textContent = ok;
      document.getElementById('sDone').textContent = done + '/' + QS.length;
      document.getElementById('qbar').style.width = (done / QS.length * 100) + '%';
    }
    box.addEventListener('click', e => {
      const b = e.target.closest('.opt');
      if(b && !b.disabled){ ans[+b.closest('.q').dataset.i] = +b.dataset.j; save(ans); paint(); return; }
      const s = e.target.closest('[data-sim]');
      if(s && setSim){
        setSim(QS[+s.dataset.sim].sim);
        document.getElementById('simulador').scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
      }
    });
    document.getElementById('resetQ').addEventListener('click', () => {
      ans = {}; save(ans); paint(); document.getElementById('questoes').scrollIntoView();
    });
    paint();
  }


  // painel de passos: lines = [[conta, comentário], ...]; o último é o resultado
  function steps(lines){
    const box = document.getElementById('steps');
    box.innerHTML = '<ol>' + lines.map((l, i) => `<li${i === lines.length - 1 ? ' class="res"' : ''}><div><span class="m"></span><span class="c"></span></div></li>`).join('') + '</ol>';
    box.querySelectorAll('li').forEach((li, i) => {
      li.querySelector('.m').textContent = lines[i][0];
      li.querySelector('.c').textContent = lines[i][1] || '';
    });
  }
  // número bonito: inteiro, fração simplificada ou decimal
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  function frac(n, d){
    if(d < 0){ n = -n; d = -d; }
    const g = gcd(n, d) || 1; n /= g; d /= g;
    return d === 1 ? String(n).replace('-', '−') : (String(n).replace('-', '−') + '/' + d);
  }
  const num = (x, dmax = 2) => Number.isInteger(x) ? String(x).replace('-', '−') : x.toLocaleString('pt-BR', {maximumFractionDigits: dmax}).replace('-', '−');
  const sig = (x) => (x < 0 ? '− ' : '+ ') + num(Math.abs(x));
  function out(...els){ els.forEach(el => { const o = document.getElementById('o_' + el.id); if(o) o.textContent = num(+el.value) + (el.dataset.unit || ''); }); }

  return {css, fmt, reduce, canvas, arrow, quiz, steps, frac, num, sig, out};
})();
