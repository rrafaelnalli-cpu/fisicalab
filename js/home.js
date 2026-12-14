{
  // ---- cartões dos módulos ----
  const MODS = [
    {t:"Lançamento oblíquo", d:"Ângulo, alcance, altura máxima e tempo de voo.", url:"modulos/lancamento-obliquo.html", on:true,
     svg:'<path d="M10 80 Q120 -20 230 80" fill="none" stroke="var(--red)" stroke-width="3"/><circle cx="175" cy="38" r="7" fill="var(--blue)"/><line x1="0" y1="80" x2="260" y2="80" stroke="var(--muted)"/>'},
    {t:"Circuitos elétricos", url:"modulos/circuitos.html", on:true, d:"Lei de Ohm, resistores em série e em paralelo.",
     svg:'<rect x="40" y="15" width="180" height="60" fill="none" stroke="var(--muted)" stroke-width="2"/><path d="M100 15 l6 -8 l8 16 l8 -16 l8 16 l8 -16 l6 8" fill="var(--bg)" stroke="var(--red)" stroke-width="2.5"/><line x1="36" y1="38" x2="44" y2="38" stroke="var(--blue)" stroke-width="3"/><line x1="32" y1="52" x2="48" y2="52" stroke="var(--blue)" stroke-width="3"/>'},
    {t:"Ondas", url:"modulos/ondas.html", on:true, d:"Frequência, comprimento de onda e velocidade.",
     svg:'<path d="M0 45 C20 5 40 5 60 45 S100 85 120 45 S160 5 180 45 S220 85 240 45 S280 5 300 45" fill="none" stroke="var(--blue)" stroke-width="3"/><line x1="0" y1="45" x2="260" y2="45" stroke="var(--muted)" stroke-dasharray="4 4"/>'},
    {t:"Óptica", url:"modulos/optica.html", on:true, d:"Reflexão, refração e reflexão total.",
     svg:'<line x1="0" y1="50" x2="260" y2="50" stroke="var(--muted)"/><path d="M40 10 L130 50 L210 80" fill="none" stroke="var(--red)" stroke-width="3"/><rect x="0" y="50" width="260" height="40" fill="var(--blue)" opacity=".12"/>'},
    {t:"Trigonometria", url:"modulos/trigonometria.html", on:true, d:"Seno, cosseno e tangente no círculo unitário.",
     svg:'<circle cx="130" cy="45" r="38" fill="none" stroke="var(--muted)" stroke-width="2"/><line x1="130" y1="45" x2="158" y2="20" stroke="var(--red)" stroke-width="3"/><line x1="158" y1="20" x2="158" y2="45" stroke="var(--blue)" stroke-width="3"/>'},
    {t:"Movimento harmônico", url:"modulos/mhs.html", on:true, d:"Molas, pêndulos e energia que vai e volta.",
     svg:'<path d="M20 45 l10 -14 l10 28 l10 -28 l10 28 l10 -28 l10 28 l10 -14" fill="none" stroke="var(--muted)" stroke-width="2.5"/><rect x="100" y="25" width="44" height="40" rx="4" fill="var(--blue)"/><line x1="0" y1="66" x2="260" y2="66" stroke="var(--muted)"/>'},
    {t:"Leis de Newton", d:"Inércia, F = m · a, ação e reação e plano inclinado.", url:"modulos/newton.html", on:true,
     svg:'<path d="M20 80 L240 80 L20 20 Z" fill="var(--paper)" stroke="var(--muted)" stroke-width="2"/><rect x="95" y="22" width="30" height="30" fill="var(--blue)" transform="rotate(15 110 37)"/><line x1="110" y1="40" x2="110" y2="85" stroke="var(--red)" stroke-width="3"/>'},
    {t:"Energia mecânica", d:"Energia potencial, cinética, conservação e potência.",  url:"modulos/energia.html", on:true,
     svg:'<path d="M20 10 Q130 150 240 10" fill="none" stroke="var(--muted)" stroke-width="3"/><circle cx="60" cy="38" r="9" fill="var(--blue)"/><line x1="20" y1="10" x2="240" y2="10" stroke="var(--red)" stroke-dasharray="5 5"/>'},
    {t:"Hidrostática", d:"Densidade, empuxo, pressão e prensa hidráulica.", url:"modulos/hidrostatica.html", on:true,
     svg:'<rect x="40" y="35" width="180" height="50" fill="var(--blue)" opacity=".2"/><path d="M40 10 V85 H220 V10" fill="none" stroke="var(--muted)" stroke-width="2.5"/><rect x="110" y="20" width="36" height="30" fill="#c9a36b"/><line x1="40" y1="35" x2="220" y2="35" stroke="var(--blue)" stroke-width="2"/>'},
    {t:"Função do 2º grau", d:"Parábola, raízes, Bhaskara, vértice e máximo ou mínimo.", url:"modulos/funcao-2-grau.html", on:true,
     svg:'<line x1="10" y1="60" x2="250" y2="60" stroke="var(--muted)"/><line x1="130" y1="5" x2="130" y2="88" stroke="var(--muted)"/><path d="M60 10 Q130 140 200 10" fill="none" stroke="var(--blue)" stroke-width="3"/><circle cx="91" cy="60" r="5" fill="var(--red)"/><circle cx="169" cy="60" r="5" fill="var(--red)"/>'},
    {t:"Cinemática", d:"MRU, MRUV, Torricelli e leitura de gráficos.", url:"modulos/cinematica.html", on:true,
     svg:'<line x1="20" y1="80" x2="240" y2="80" stroke="var(--muted)"/><line x1="20" y1="10" x2="20" y2="80" stroke="var(--muted)"/><path d="M20 78 Q140 75 240 12" fill="none" stroke="var(--blue)" stroke-width="3"/><path d="M20 70 L240 30" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-dasharray="6 5"/>'},
    {t:"Calorimetria", d:"Calor sensível, calor latente e mudanças de fase.", url:"modulos/calorimetria.html", on:true,
     svg:'<path d="M20 82 L60 60 L105 60 L150 25 L215 25 L245 10" fill="none" stroke="var(--red)" stroke-width="3"/><line x1="20" y1="60" x2="245" y2="60" stroke="var(--muted)" stroke-dasharray="4 4"/><line x1="20" y1="25" x2="245" y2="25" stroke="var(--muted)" stroke-dasharray="4 4"/>'},
    {t:"Eletrostática", d:"Cargas, lei de Coulomb, campo elétrico e eletrização.", url:"modulos/eletrostatica.html", on:true,
     svg:'<circle cx="75" cy="45" r="18" fill="var(--red)"/><circle cx="185" cy="45" r="18" fill="var(--blue)"/><text x="75" y="52" text-anchor="middle" fill="#fff" font-size="22" font-weight="700">+</text><text x="185" y="52" text-anchor="middle" fill="#fff" font-size="22" font-weight="700">−</text><path d="M97 45 H125 M163 45 H135" stroke="var(--ink)" stroke-width="3"/>'}
  ];
  document.getElementById('mods').innerHTML = MODS.map(m => {
    const inner = `<svg viewBox="0 0 260 90" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${m.svg}</svg><span class="tag">${m.on ? 'Disponível' : 'Em breve'}</span><h3>${m.t}</h3><p>${m.d}</p>`;
    return m.on ? `<a class="mod on" href="${m.url}">${inner}</a>` : `<div class="mod">${inner}</div>`;
  }).join('');

  document.getElementById('proBtn').addEventListener('click', e => {
    e.preventDefault();
    document.getElementById('proMsg').textContent = 'O plano Pro ainda está sendo preparado. Por enquanto, aproveite tudo que é grátis!';
  });

  // ---- animação do topo: três ângulos com a mesma velocidade ----
  const cv = document.getElementById('heroCanvas');
  const ctx = cv.getContext('2d');
  const ANG = [30, 45, 60, 75];
  const COL = ['--blue', '--red', '--blue', '--muted'];
  const v0 = 20, g = 10;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, t0 = performance.now();

  function size(){
    const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const ro = new ResizeObserver(size); ro.observe(cv);

  const css = (() => {
    const probe = document.createElement('i');
    probe.style.display = 'none';
    document.body.appendChild(probe);
    return v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
  })();

  function draw(now){
    if(!W){ requestAnimationFrame(draw); return; }
    const maxR = v0 * v0 / g, maxH = v0 * v0 / (2 * g);
    const pad = 30, sx = (W - pad * 2) / maxR, sy = (H - pad * 2.2) / maxH;
    const s = Math.min(sx, sy * 1.0);
    const ox = pad, oy = H - pad;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = css('--line'); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.stroke();
    const time = reduce ? 99 : ((now - t0) / 1000) % 4.6;
    ANG.forEach((a, i) => {
      const th = a * Math.PI / 180, vx = v0 * Math.cos(th), vy = v0 * Math.sin(th), T = 2 * vy / g;
      ctx.strokeStyle = css(COL[i]); ctx.lineWidth = a === 45 ? 3 : 1.8;
      ctx.setLineDash(a === 45 ? [] : [6, 5]);
      ctx.beginPath();
      for(let k = 0; k <= 60; k++){
        const t = T * k / 60, x = ox + vx * t * s, y = oy - (vy * t - g * t * t / 2) * s;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke(); ctx.setLineDash([]);
      const tt = Math.min(time, T);
      const bx = ox + vx * tt * s, by = oy - (vy * tt - g * tt * tt / 2) * s;
      ctx.fillStyle = css(COL[i]);
      ctx.beginPath(); ctx.arc(bx, by, a === 45 ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillText(a + '°', ox + vx * (T / 2) * s - 10, oy - (vy * vy / (2 * g)) * s - 10);
    });
    if(!reduce) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  if(reduce) ro.observe(cv), setTimeout(() => draw(0), 100);
}
