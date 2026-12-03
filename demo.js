/* Demos de la landing: animaciones que se reproducen como videos en bucle.
   Cada bloque (.cx) es un "reproductor" con pestañas: en automático recorre sus escenas una tras otra;
   al tocar una pestaña se queda en esa escena y la repite. Sin JS o con movimiento reducido todo queda
   en su estado final y las pestañas solo cambian de vista. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STOP = Symbol('stop');
  const $ = (r, s) => r.querySelector(s);
  const $$ = (r, s) => [...r.querySelectorAll(s)];
  const k = (r, name) => r.querySelector(`[data-k="${name}"]`);
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PP = '<svg class="cx-pause" viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="1"/><rect x="7" y="1.5" width="3" height="9" rx="1"/></svg><svg class="cx-play" viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg>';

  /* lo nuevo de una plática queda a la vista: su caja baja sola (sin mover la página) */
  function follow(el) {
    const box = el.closest('.cx-scroll');
    if (!box || box.scrollHeight <= box.clientHeight) return;
    const d = el.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + 14;
    if (d > 0) box.scrollBy({ top: d, behavior: RM ? 'auto' : 'smooth' });
  }

  /* ---------- el reproductor ---------- */
  function player(root, { scenes, title, onSelect, cursorHost }) {
    const tabs = $$(root, '[role="tab"]');
    const views = (key) => root.querySelector(`[data-view="${key}"]`);
    const st = { gen: 0, key: tabs[0].dataset.tab, auto: true, paused: false, visible: false, el: 0, dur: 1 };
    let pp = $(root, '.cx-pp');
    let cursor = cursorHost && $(cursorHost, '.cx-cursor');

    function select(key, focus) {
      st.key = key;
      tabs.forEach((t) => {
        const on = t.dataset.tab === key;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
        $(t, '.cx-prog')?.style.setProperty('--p', 0);
      });
      tabs.forEach((t) => { const v = views(t.dataset.tab); if (v) v.hidden = t.dataset.tab !== key; });
      if (title) title.textContent = views(key)?.dataset.title || title.textContent;
      onSelect?.(key);
    }

    function setProg() {
      const t = tabs.find((t) => t.dataset.tab === st.key);
      $(t, '.cx-prog')?.style.setProperty('--p', Math.min(1, st.el / st.dur).toFixed(3));
    }

    const live = () => !st.paused && st.visible && !document.hidden;

    function wait(ms) {
      const g = st.gen;
      return new Promise((res, rej) => {
        let left = ms, last = performance.now();
        const tick = (t) => {
          if (g !== st.gen) return rej(STOP);
          const dt = Math.min(t - last, 250); last = t; // tope: un salto largo (pestaña dormida) no adelanta la escena
          if (live()) { left -= dt; st.el += dt; setProg(); }
          left <= 0 ? res() : requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }

    function reset(view) {
      $$(view, '.is-in').forEach((e) => e.classList.remove('is-in'));
      $$(view, '.is-typing,.cx-flash,.is-press').forEach((e) => e.classList.remove('is-typing', 'cx-flash', 'is-press'));
      $$(view, '[data-type]').forEach((e) => { e.textContent = ''; });
      [view, ...$$(view, '.cx-scroll')].forEach((b) => { b.scrollTop = 0; });
      cursor?.classList.remove('is-on', 'is-click');
      view.hidden = true; void view.offsetWidth; view.hidden = false; // vuelve a correr la entrada de escena
    }

    const ctx = {
      st, wait,
      show: (el) => { if (el) { el.classList.add('is-in'); follow(el); } },
      hide: (el) => el && el.classList.remove('is-in'),
      follow,
      async steps(list, gap) { for (const el of list) { el.classList.add('is-in'); follow(el); await wait(gap); } },
      async type(el, text, speed = 34) {
        el.classList.add('is-typing');
        for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await wait(speed + (text[i - 1] === ' ' ? 30 : 0)); }
        el.classList.remove('is-typing');
      },
      async point(el) {
        if (!cursor || !el) return;
        const host = cursorHost.getBoundingClientRect(), r = el.getBoundingClientRect();
        cursor.classList.add('is-on');
        cursor.style.transform = `translate(${r.left - host.left + r.width * 0.55}px, ${r.top - host.top + r.height * 0.6}px)`;
        await wait(760);
      },
      async click(el) {
        await ctx.point(el);
        cursor?.classList.remove('is-click'); cursor?.getBoundingClientRect(); cursor?.classList.add('is-click');
        el.classList.add('is-press'); await wait(160); el.classList.remove('is-press');
        await wait(220);
      },
      away() { cursor?.classList.remove('is-on'); },
    };

    async function loop() {
      const g = ++st.gen;
      while (g === st.gen) {
        const key = st.key, scene = scenes[key];
        select(key);
        const view = views(key);
        reset(view);
        st.el = 0; st.dur = scene.dur(ctx);
        try { await scene.run(view, ctx); ctx.away(); await wait(1400); }
        catch (e) { if (e !== STOP) throw e; return; }
        if (st.auto) select(tabs[(tabs.findIndex((t) => t.dataset.tab === key) + 1) % tabs.length].dataset.tab);
      }
    }

    function choose(key, focus) {
      st.auto = false; root.classList.remove('is-auto');
      setPaused(false);
      select(key, focus);
      if (RM) { scenes[key].still?.(views(key)); return; }
      root.classList.add('cx-js');
      loop();
    }

    function setPaused(v) {
      st.paused = v;
      if (pp) { pp.setAttribute('aria-pressed', v); pp.setAttribute('aria-label', v ? 'Reanudar la demo' : 'Pausar la demo'); }
    }

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => choose(t.dataset.tab));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        choose(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true);
      });
    });

    if (RM) { select(st.key); scenes[st.key].still?.(views(st.key)); return { st, ctx, restart() {} }; }

    if (!pp) {
      pp = document.createElement('button');
      pp.type = 'button'; pp.className = 'cx-pp cx-pp--corner cx-pp--pause'; pp.dataset.pause = ''; pp.innerHTML = PP;
      (root.querySelector('.cx-stage, .cx-topic-stage') || root).append(pp);
    }
    if (cursorHost && !cursor) {
      cursorHost.insertAdjacentHTML('beforeend', '<svg class="cx-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5 19 13l-6.5 1.2L9 20.5z" fill="#fff" stroke="#161c1a" stroke-width="1.4" stroke-linejoin="round"/></svg>');
      cursor = $(cursorHost, '.cx-cursor');
    }
    setPaused(false);
    pp.addEventListener('click', () => setPaused(!st.paused));
    // hasta que se ve por primera vez queda en su estado final; entonces empieza a "grabar"
    new IntersectionObserver(([e]) => {
      st.visible = e.isIntersecting;
      if (st.visible && !root.classList.contains('cx-js')) { root.classList.add('cx-js', 'is-auto'); loop(); }
    }, { threshold: 0.3 }).observe(root);
    return { st, ctx, restart: loop, choose };
  }

  /* ---------- #demo: el dashboard ---------- */
  const app = $(document, '[data-cx-app]');
  if (app) {
    player(app, {
      title: $(app, '[data-title]'),
      cursorHost: $(app, '.cx-main'),
      scenes: {
        conv: {
          dur: () => 9800,
          async run(v, c) {
            await c.wait(500);
            await c.click(k(v, 'call'));
            c.away();
            await c.steps($$(v, '.cx-thread [data-step]'), 900);
            await c.steps($$(v, '.cx-chips [data-step]'), 420);
            c.show($(v, '.cx-note')); await c.wait(3000);
          },
        },
        tareas: {
          dur: () => 12500,
          async run(v, c) {
            const segc = k(v, 'segcall'), segw = k(v, 'segwa');
            segc.classList.add('is-on'); segw.classList.remove('is-on');
            await c.wait(600);
            await c.click(k(v, 'add'));
            c.show(k(v, 'form')); c.away();
            const [a, b] = $$(v, '.cx-input');
            await c.type(a, a.dataset.type);
            await c.wait(250);
            await c.type(b, b.dataset.type, 30);
            await c.click(segw); segc.classList.remove('is-on'); segw.classList.add('is-on');
            await c.click(k(v, 'save'));
            c.hide(k(v, 'form')); c.away();
            const row = k(v, 'newtask'); c.show(row); row.classList.add('cx-flash');
            c.show(k(v, 'toast')); await c.wait(2600); c.hide(k(v, 'toast')); await c.wait(900);
          },
        },
        llamar: {
          dur: () => 15500,
          async run(v, c) {
            const box = k(v, 'box'), state = k(v, 'state'), wave = k(v, 'wave'), timer = k(v, 'timer');
            wave.classList.remove('is-live');
            await c.wait(500);
            await c.click(box); c.away();
            await c.type(box, box.dataset.type, 26);
            await c.click(k(v, 'call')); c.away();
            state.textContent = 'Marcando…'; timer.textContent = '00:00'; c.show(k(v, 'status'));
            await c.wait(1600);
            state.textContent = 'En llamada'; wave.classList.add('is-live');
            for (let s = 0; s <= 134; s += 4) { timer.textContent = `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; await c.wait(110); }
            wave.classList.remove('is-live'); state.textContent = 'Llamada terminada · 2 min';
            c.show(k(v, 'result')); await c.wait(3600);
          },
        },
      },
    });
  }

  /* ---------- #como: los 3 pasos ---------- */
  const steps = $(document, '[data-cx-steps]');
  if (steps) {
    const stage = $(steps, '.cx-stage');
    const scene = $(steps, '[data-view="llamada"]');
    const caption = k(scene, 'caption'), speaker = k(scene, 'speaker'), log = k(scene, 'log'), orb = k(scene, 'orb'), timerEl = k(scene, 'timer');
    const soundBtn = k(scene, 'sound'), soundLabel = k(scene, 'soundlabel');
    let sound = false;
    const aud = new Audio(); aud.preload = 'none';
    const data = fetch('media/llamada/llamada.json').then((r) => r.json()).catch(() => null);
    const NAMES = { contigo: 'Contigo', rosa: 'Doña Rosa' };
    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    let lines = null;
    data.then((d) => { lines = d?.lines || null; });

    const words = (line) => {
      caption.innerHTML = line.words.map(([w]) => `<span class="w">${esc(w)}</span>`).join(' ');
      speaker.textContent = NAMES[line.who]; speaker.classList.toggle('is-rosa', line.who === 'rosa');
      return $$(caption, '.w');
    };
    const mark = (spans, line, t) => spans.forEach((s, i) => s.classList.toggle('is-said', t >= line.words[i][1]));
    const addLog = (line) => {
      const p = document.createElement('p'); p.textContent = `${NAMES[line.who]}: ${line.text}`;
      log.append(p); while (log.children.length > 3) log.firstChild.remove();
    };

    const p = player(steps, {
      cursorHost: stage,
      scenes: {
        programa: {
          dur: () => 8200,
          async run(v, c) {
            await c.wait(400);
            await c.steps($$(v, '.cx-days [data-step]'), 140);
            await c.wait(300);
            for (const sw of $$(v, '.cx-sw')) { await c.click(sw); sw.classList.add('is-in'); }
            await c.click(k(v, 'save')); c.away();
            c.show(k(v, 'toast')); await c.wait(2600); c.hide(k(v, 'toast'));
          },
        },
        llamada: {
          dur: (c) => {
            const use = lines ? (c.st.auto && !sound ? lines.slice(0, 4) : lines) : [];
            return use.reduce((a, l) => a + l.dur * 1000 + 350, 600) || 8000;
          },
          async run(v, c) {
            const d = await data;
            log.innerHTML = ''; orb.classList.remove('is-talk');
            if (!d) { await c.wait(6000); return; }
            const use = c.st.auto && !sound ? d.lines.slice(0, 4) : d.lines;
            let clock = 0;
            await c.wait(500);
            for (const line of use) {
              const spans = words(line);
              orb.classList.add('is-talk');
              if (sound) {
                const a = aud; a.src = line.src;
                try {
                  await a.play();
                  while (!a.ended) {
                    const on = !c.st.paused && c.st.visible;
                    if (!on && !a.paused) a.pause(); else if (on && a.paused) a.play().catch(() => {});
                    mark(spans, line, a.currentTime); timerEl.textContent = fmt(clock + a.currentTime);
                    await c.wait(40).catch((e) => { a.pause(); throw e; });
                  }
                } catch (e) { if (e === STOP) throw e; sound = false; syncSound(); }
              } else {
                for (let t = 0; t < line.dur; t += 0.05) { mark(spans, line, t); timerEl.textContent = fmt(clock + t); await c.wait(50); }
              }
              mark(spans, line, 99); clock += line.dur;
              orb.classList.remove('is-talk');
              await c.wait(350);
              addLog(line);
            }
            if (sound) { sound = false; syncSound(); } // después de escucharla una vez, sigue en silencio
          },
          still() { /* sin animación: la frase inicial queda escrita */ },
        },
        resumen: {
          dur: () => 7600,
          async run(v, c) {
            await c.wait(300);
            c.show(k(v, 'toast')); await c.wait(1100);
            await c.steps($$(v, '.cx-result [data-step]'), 650);
            c.show($(v, '.cx-note')); await c.wait(2400);
            c.hide(k(v, 'toast')); await c.wait(1200);
          },
        },
      },
    });

    function syncSound() {
      soundBtn.setAttribute('aria-pressed', sound);
      soundLabel.textContent = sound ? 'Quitar el sonido' : 'Escuchar la llamada';
    }
    soundBtn.addEventListener('click', () => {
      sound = !sound; syncSound();
      if (sound && lines) { aud.src = lines[0].src; aud.play().then(() => aud.pause()).catch(() => {}); } else aud.pause();
      if (RM) {
        // con movimiento reducido no hay bucle: suena la llamada completa, sin animar
        if (!sound) return;
        data.then((d) => {
          if (!d) return;
          let i = 0;
          const next = () => { if (!sound || i >= d.lines.length) { sound = false; syncSound(); return; }
            const l = d.lines[i++]; caption.textContent = l.text; speaker.textContent = NAMES[l.who];
            aud.src = l.src; aud.onended = next; aud.play().catch(() => { sound = false; syncSound(); }); };
          next();
        });
        return;
      }
      p.choose('llamada');
    });
  }

  /* ---------- #temas: de qué platica ---------- */
  const TOPICS = [
    ['Medicinas', [['c', '¿Ya se tomó la pastilla de la presión, doña Rosa?'], ['m', 'Sí, mija, con el desayuno.'], ['c', 'Muy bien. Ya le quedan pocas, ¿quiere que le avise a su hija para la receta?'], ['m', 'Ándale, sí, dile.']], 'Tomó su medicina · pedir la receta'],
    ['La presión', [['c', '¿Se tomó la presión esta mañana?'], ['m', 'Sí, salió en 130 y 80.'], ['c', 'Va muy bien, igual que ayer. Lo dejo anotado para su doctor.'], ['m', 'Ay, qué bueno.']], 'Presión 130/80 · estable'],
    ['Citas médicas', [['c', 'El jueves a las once tiene cita con el cardiólogo. ¿Ya sabe quién la lleva?'], ['m', 'Mi hijo dijo que pasa por mí.'], ['c', 'Perfecto. El miércoles en la tarde se lo vuelvo a recordar.'], ['m', 'Gracias, mija, se me olvida todo.']], 'Cita jueves 11:00 · la lleva su hijo'],
    ['Cómo durmió', [['c', '¿Cómo durmió anoche?'], ['m', 'Mal, me dolió la rodilla toda la noche.'], ['c', 'Lo siento mucho. ¿Le había pasado antes?'], ['m', 'Desde el lunes, pero no quise decir nada.']], 'Durmió mal · dolor de rodilla desde el lunes'],
    ['La comida', [['c', '¿Qué desayunó hoy?'], ['m', 'Unos huevitos a la mexicana con frijoles.'], ['c', '¡Qué rico! Acuérdese de tomar agua, que hace calor.'], ['m', 'Sí, ahorita me sirvo un vaso.']], 'Desayunó bien · recordarle el agua'],
    ['Los nietos', [['c', '¿Cómo están los nietos?'], ['m', '¡La chiquita ya camina! Me mandaron un video.'], ['c', '¡Qué emoción! ¿Ya da sus pasitos sola?'], ['m', 'Sí, hasta se fue derechito con su papá.']], 'Ánimo: contenta · habló de los nietos'],
    ['El clima', [['c', 'Dicen que esta noche va a bajar mucho la temperatura.'], ['m', 'Ay, ¿sí? Pues saco la cobija gruesa.'], ['c', 'Muy bien, y cierre la ventana de la cocina.'], ['m', 'Sí, mija, ahorita la cierro.']], 'Aviso de frío · ya sacó la cobija'],
    ['El mercado', [['c', '¿Va a ir al mercado hoy?'], ['m', 'Sí, con la vecina, como a las doce.'], ['c', 'Qué bien. ¿Le recuerdo que compre su fruta?'], ['m', 'Sí, que no se me olvide la papaya.']], 'Sale al mercado con la vecina a las 12:00'],
    ['La telenovela', [['c', '¿Vio el capítulo de anoche?'], ['m', '¡Sí! Por fin le dijo la verdad.'], ['c', '¡No me diga! ¿Y qué hizo él?'], ['m', 'Se fue sin decir nada. Hoy no me lo pierdo.']], 'Ánimo: contenta · se desveló con la novela'],
    ['El futbol', [['c', '¿Vio el partido del domingo?'], ['m', '¡Claro! Ganamos dos a uno.'], ['c', '¡Qué partidazo! ¿Lo vio con alguien?'], ['m', 'Con mi compadre, aquí en la casa.']], 'Ánimo: contenta · vio el futbol con su compadre'],
  ];
  const topics = $(document, '[data-cx-topics]');
  if (topics) {
    const chips = k(topics, 'chips'), thread = k(topics, 'thread'), note = k(topics, 'note');
    note.dataset.step = '';
    chips.innerHTML = TOPICS.map(([name], i) => `<button class="cx-topic" type="button" role="tab" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-tab="t${i}">${name}<i class="cx-prog"></i></button>`).join('');
    const bubble = ([who, text]) => {
      const row = document.createElement('div');
      row.className = who === 'c' ? 'cx-row-ai' : 'cx-row-me';
      row.innerHTML = `<p class="cx-bubble"><span class="cx-who">${who === 'c' ? 'Contigo' : 'Mamá'}</span>${esc(text)}</p>`;
      return row;
    };
    const still = (i) => () => { thread.replaceChildren(...TOPICS[i][1].map(bubble)); note.textContent = TOPICS[i][2]; };
    still(0)(); // en reposo (antes de verse, sin JS de animación) ya muestra una plática completa
    const scenes = {};
    TOPICS.forEach(([, lines, summary], i) => {
      scenes[`t${i}`] = {
        dur: () => lines.reduce((a, [, t]) => a + 700 + t.length * 22, 0) + 3600,
        async run(_, c) {
          thread.replaceChildren(); c.hide(note); note.textContent = summary;
          await c.wait(400);
          for (const line of lines) {
            const dots = bubble([line[0], '']); dots.querySelector('.cx-bubble').className = 'cx-bubble is-dots';
            dots.querySelector('.cx-bubble').innerHTML = '<i></i><i></i><i></i>';
            thread.append(dots); follow(dots); await c.wait(700);
            const b = bubble(line); dots.replaceWith(b); follow(b); await c.wait(line[1].length * 22);
          }
          c.show(note); await c.wait(2800);
        },
        still: still(i),
      };
    });
    // el reproductor busca las vistas por data-view: todas comparten el mismo escenario
    const stage = $(topics, '.cx-topic-stage');
    stage.dataset.view = 't0';
    player(topics, {
      scenes,
      onSelect: (key) => { stage.dataset.view = key; stage.hidden = false; if (RM) still(+key.slice(1))(); },
    });
  }

  /* ---------- #alertas: el historial de la mañana, paso a paso, en bucle ---------- */
  const alert = $(document, '[data-cx-alert]');
  if (alert && !RM) {
    const items = $$(alert, '[data-step]');
    const pp = document.createElement('button');
    pp.type = 'button'; pp.className = 'cx-pp cx-pp--corner cx-pp--pause'; pp.dataset.pause = ''; pp.innerHTML = PP;
    alert.append(pp);
    let paused = false, visible = false, started = false;
    const sync = () => { pp.setAttribute('aria-pressed', paused); pp.setAttribute('aria-label', paused ? 'Reanudar la demo' : 'Pausar la demo'); };
    pp.addEventListener('click', () => { paused = !paused; sync(); }); sync();
    const wait = (ms) => new Promise((res) => { let last = performance.now(); const tick = (t) => { const dt = Math.min(t - last, 250); last = t; if (!paused && visible && !document.hidden) ms -= dt; ms <= 0 ? res() : requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    const run = async () => {
      for (;;) {
        items.forEach((li) => li.classList.remove('is-in'));
        await wait(600);
        for (const li of items) { li.classList.add('is-in'); await wait(1300); }
        await wait(4200);
      }
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !started) { started = true; alert.classList.add('cx-js'); run(); }
    }, { threshold: 0.3 }).observe(alert);
  }
})();
