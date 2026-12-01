/** Interacciones de la landing. Todo el contenido se ve sin este script; aquí solo se suma movimiento y los controles. */
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Navegación: fondo sólido al salir de la portada
const nav = document.querySelector<HTMLElement>('[data-nav]');
const portada = document.querySelector('#inicio');
if (nav && portada) {
  new IntersectionObserver(([e]) => nav.classList.toggle('solida', !e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(portada);
}

// Entradas al hacer scroll y contadores
const cuentas = (raiz: Element) => raiz.querySelectorAll<HTMLElement>('[data-cuenta]').forEach((el) => {
  if (el.dataset.hecho) return;
  el.dataset.hecho = '1';
  const fin = Number(el.dataset.cuenta);
  if (reducido) return;
  const t0 = performance.now();
  const paso = (t: number) => {
    const k = Math.min(1, (t - t0) / 1400);
    el.textContent = String(Math.round(fin * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
});
const visor = new IntersectionObserver((entradas) => entradas.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('visible');
  cuentas(e.target);
  visor.unobserve(e.target);
}), { threshold: 0.05 });
document.querySelectorAll('[data-r]').forEach((el) => visor.observe(el));

// Palabra que rota en la portada
const palabra = document.querySelector<HTMLElement>('[data-rota]');
if (palabra && !reducido) {
  const lista: string[] = JSON.parse(palabra.dataset.rota ?? '[]');
  let i = 0;
  setInterval(() => {
    palabra.classList.add('sale');
    setTimeout(() => { i = (i + 1) % lista.length; palabra.textContent = lista[i]; palabra.classList.remove('sale'); }, 260);
  }, 2600);
}

// Pestañas del producto: avanzan solas y se detienen al tocarlas
const tablist = document.querySelector<HTMLElement>('[data-pestanas]');
if (tablist) {
  const tabs = [...tablist.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const DUR = 7000;
  let auto = !reducido;
  let reloj: number | undefined;
  tablist.style.setProperty('--dur', `${DUR}ms`);
  const elegir = (n: number, foco = false) => {
    tabs.forEach((t, i) => {
      const sel = i === n;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')!)!.hidden = !sel;
    });
    if (foco) tabs[n].focus();
    tabs[n].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    programar();
  };
  const actual = () => tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
  const programar = () => {
    clearTimeout(reloj);
    if (auto) reloj = window.setTimeout(() => elegir((actual() + 1) % tabs.length), DUR);
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => { auto = false; tablist.classList.add('pausado'); elegir(i); }));
  tablist.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    auto = false; tablist.classList.add('pausado');
    elegir((actual() + d + tabs.length) % tabs.length, true);
  });
  if (reducido) tablist.classList.add('pausado');
  new IntersectionObserver(([e]) => { if (e.isIntersecting) programar(); else clearTimeout(reloj); }).observe(tablist);
}

// Planes: mensual o anual
const periodo = document.querySelector<HTMLElement>('[data-periodo]');
if (periodo) {
  periodo.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => {
    const p = b.dataset.p as 'mes' | 'anio';
    periodo.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    document.querySelectorAll<HTMLElement>('[data-mes]').forEach((el) => {
      el.classList.add('cambia');
      setTimeout(() => { el.textContent = el.dataset[p === 'mes' ? 'mes' : 'anio']!; el.classList.remove('cambia'); }, 180);
    });
    document.querySelectorAll<HTMLElement>('[data-per-mes]').forEach((el) => { el.textContent = p === 'mes' ? el.dataset.perMes! : el.dataset.perAnio!; });
    document.querySelectorAll<HTMLElement>('[data-nota-mes]').forEach((el) => { el.textContent = p === 'mes' ? el.dataset.notaMes! : el.dataset.notaAnio!; });
  }));
}

// Formulario: abre WhatsApp con el mensaje armado
const form = document.querySelector<HTMLFormElement>('[data-contacto]');
form?.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const d = new FormData(form);
  const v = (k: string) => String(d.get(k) ?? '').trim();
  const lineas = [
    'Hola, quiero una demo de AtenaSkool.',
    `Nombre: ${v('nombre')}`,
    `Colegio: ${v('colegio')}`,
    v('alumnos') && `Alumnos: ${v('alumnos')}`,
    `Plan de interés: ${v('plan')}`,
    v('telefono') && `Teléfono: ${v('telefono')}`,
    v('mensaje') && `Mensaje: ${v('mensaje')}`,
  ].filter(Boolean).join('\n');
  window.open(`${form.action}?text=${encodeURIComponent(lineas)}`, '_blank', 'noopener');
});
