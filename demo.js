/* Demos de la landing de Apapachia: pantallas de iPhone que se reproducen como videos en bucle.
   Cada bloque es un "reproductor" con pestañas: en automático recorre sus escenas; al tocar una pestaña
   se queda en esa escena y la repite. Un círculo de toque hace los "clics". Sin JS o con movimiento
   reducido todo queda en su estado final. Los textos van en los dos idiomas (data-l) y el CSS muestra
   el que toca. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STOP = Symbol('stop');
  const $ = (r, s) => r.querySelector(s);
  const $$ = (r, s) => [...r.querySelectorAll(s)];
  const k = (r, name) => r.querySelector(`[data-k="${name}"]`);
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = () => (document.documentElement.dataset.lang === 'en' ? 'en' : 'es');
  const bi = (es, en) => `<span data-l="es">${esc(es)}</span><span data-l="en">${esc(en)}</span>`;
  const PAUSE = { es: ['Pausar la demo', 'Reanudar la demo'], en: ['Pause the demo', 'Resume the demo'] };

  function follow(el) {
    const box = el.closest('.cx-scroll');
    if (!box || box.scrollHeight <= box.clientHeight) return;
    const d = el.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + 14;
    if (d > 0) box.scrollBy({ top: d, behavior: RM ? 'auto' : 'smooth' });
  }
  const typed = (el) => (L() === 'en' && el.dataset.typeEn) || el.dataset.type;

  /* ---------- el reproductor ---------- */
  function player(root, { scenes, title, onSelect, tapHost }) {
    const tabs = $$(root, '[role="tab"]');
    const views = (key) => root.querySelector(`[data-view="${key}"]`);
    const st = { gen: 0, key: tabs[0].dataset.tab, auto: true, paused: false, visible: false, el: 0, dur: 1 };
    const pp = $(root, '.cx-pp');
    let tap = null;

    function select(key, focus) {
      st.key = key;
      tabs.forEach((t) => {
        const on = t.dataset.tab === key;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
        $(t, '.cx-prog')?.style.setProperty('--p', 0);
      });
      tabs.forEach((t) => { const v = views(t.dataset.tab); if (v && v !== views(key)) v.hidden = true; });
      const v = views(key); if (v) v.hidden = false;
      if (title && v?.dataset.titleEs) title.innerHTML = bi(v.dataset.titleEs, v.dataset.titleEn);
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
          const dt = Math.min(t - last, 250); last = t;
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
      tap?.classList.remove('is-on', 'is-click');
    }
    const ctx = {
      st, wait, follow,
      show: (el) => { if (el) { el.classList.add('is-in'); follow(el); } },
      hide: (el) => el && el.classList.remove('is-in'),
      async steps(list, gap) { for (const el of list) { el.classList.add('is-in'); follow(el); await wait(gap); } },
      async type(el, text, speed = 32) {
        el.classList.add('is-typing');
        for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await wait(speed + (text[i - 1] === ' ' ? 28 : 0)); }
        el.classList.remove('is-typing');
      },
      async point(el) {
        if (!tap || !el) return;
        const h = tapHost.getBoundingClientRect(), r = el.getBoundingClientRect();
        tap.classList.add('is-on');
        tap.style.translate = `${r.left - h.left + r.width * 0.5}px ${r.top - h.top + r.height * 0.55}px`;
        await wait(700);
      },
      async click(el) {
        await ctx.point(el);
        tap?.classList.remove('is-click'); tap?.getBoundingClientRect(); tap?.classList.add('is-click');
        el.classList.add('is-press'); await wait(170); el.classList.remove('is-press');
        await wait(200);
      },
      away() { tap?.classList.remove('is-on'); },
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
      if (pp) { pp.setAttribute('aria-pressed', v); pp.setAttribute('aria-label', PAUSE[L()][v ? 1 : 0]); }
    }
    document.addEventListener('langchange', () => setPaused(st.paused));
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => choose(t.dataset.tab));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        choose(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true);
      });
    });
    if (RM) { if (pp) pp.hidden = true; select(st.key); scenes[st.key].still?.(views(st.key)); return { st, ctx, choose: (key) => { select(key); scenes[key].still?.(views(key)); } }; }
    if (tapHost) { tapHost.insertAdjacentHTML('beforeend', '<span class="cx-cursor" aria-hidden="true"></span>'); tap = $(tapHost, '.cx-cursor'); }
    setPaused(false);
    pp?.addEventListener('click', () => setPaused(!st.paused));
    select(st.key);
    new IntersectionObserver(([e]) => {
      st.visible = e.isIntersecting;
      if (st.visible && !root.classList.contains('cx-js')) { root.classList.add('cx-js', 'is-auto'); loop(); }
    }, { threshold: 0.25 }).observe(root);
    return { st, ctx, restart: loop, choose };
  }

  /* ---------- #app: la app de la familia ---------- */
  const app = $(document, '[data-cx-app]');
  if (app) {
    const mirror = $$(app, '[data-mirror] [data-for]');
    const STATE = { dial: ['Marcando…', 'Calling…'], on: ['En llamada', 'On the call'], done: ['Llamada terminada · 2 min', 'Call ended · 2 min'] };
    player(app, {
      title: $(app, '[data-title]'),
      tapHost: $(app, '[data-tap-host]'),
      onSelect: (key) => mirror.forEach((m) => m.classList.toggle('is-on', m.dataset.for === key)),
      scenes: {
        conv: {
          dur: () => 9800,
          async run(v, c) {
            await c.wait(500);
            await c.click(k(v, 'call')); c.away();
            await c.steps($$(v, '.thread [data-step]'), 900);
            await c.steps($$(v, '.chips [data-step]'), 420);
            c.show($(v, '.note')); await c.wait(3000);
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
            await c.type(a, typed(a));
            await c.wait(250);
            await c.type(b, typed(b), 30);
            await c.click(segw); segc.classList.remove('is-on'); segw.classList.add('is-on');
            await c.click(k(v, 'save'));
            c.hide(k(v, 'form')); c.away();
            const row = k(v, 'newtask'); c.show(row); row.classList.add('cx-flash');
            c.show(k(v, 'toast')); await c.wait(2600); c.hide(k(v, 'toast')); await c.wait(900);
          },
        },
        llamar: {
          dur: () => 15000,
          async run(v, c) {
            const box = k(v, 'box'), state = k(v, 'state'), wave = k(v, 'wave'), timer = k(v, 'timer');
            const set = (s) => { state.innerHTML = bi(...STATE[s]); };
            box.dataset.ph = L() === 'en' ? 'What should it talk about?' : '¿De qué quieres que le hable?';
            wave.classList.remove('is-live');
            await c.wait(500);
            await c.click(box); c.away();
            await c.type(box, typed(box), 24);
            await c.click(k(v, 'call')); c.away();
            set('dial'); timer.textContent = '00:00'; c.show(k(v, 'status'));
            await c.wait(1600);
            set('on'); wave.classList.add('is-live');
            for (let s = 0; s <= 134; s += 4) { timer.textContent = `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; await c.wait(105); }
            wave.classList.remove('is-live'); set('done');
            c.show(k(v, 'result')); await c.wait(3600);
          },
          still(v) { k(v, 'state').innerHTML = bi(...STATE.done); },
        },
      },
    });
    const st = k(app, 'state'); if (st && !st.textContent) st.innerHTML = bi(...STATE.done);
  }

  /* ---------- #como: los 3 pasos ---------- */
  const steps = $(document, '[data-cx-steps]');
  if (steps) {
    const scene = $(steps, '[data-view="llamada"]');
    const caption = k(steps, 'caption'), speaker = k(steps, 'speaker'), log = k(steps, 'log'), callcap = k(steps, 'callcap'), orb = k(scene, 'orb'), timerEl = k(scene, 'timer');
    const soundBtn = k(steps, 'sound'), soundLabel = k(steps, 'soundlabel'), whose = k(steps, 'whose');
    const WHOSE = { programa: ['Tu teléfono', 'Your phone'], llamada: ['El teléfono de Mamá', "Mom's phone"], resumen: ['Tu teléfono', 'Your phone'] };
    let sound = false;
    const aud = new Audio(); aud.preload = 'none';
    /* la llamada se oye en el idioma de la página: cada idioma tiene su audio y sus tiempos */
    /* MEDIA_V: súbelo cuando cambien los audios o los .json, para que el navegador no use los viejos */
    const MEDIA_V = '?v=2';
    const FILE = { es: 'media/llamada/llamada.json' + MEDIA_V, en: 'media/llamada/llamada.en.json' + MEDIA_V };
    const got = {}, byLang = {};
    const data = (l = L()) => (got[l] ||= fetch(FILE[l]).then((r) => r.json()).then((d) => { byLang[l] = d.lines; return d; }).catch(() => null));
    const NAMES = { contigo: 'Apapachia · IA', rosa: 'Doña Rosa' };
    const nm = (w) => (w === 'contigo' && L() === 'en' ? 'Apapachia · AI' : NAMES[w]);
    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    data();

    const words = (line, i) => {
      caption.innerHTML = line.words.map(([w]) => `<span class="w">${esc(w)}</span>`).join(' ');
      speaker.textContent = nm(line.who); speaker.classList.toggle('is-rosa', line.who === 'rosa');
      return $$(caption, '.w');
    };
    const mark = (spans, line, t) => spans.forEach((s, i) => s.classList.toggle('is-said', t >= line.words[i][1]));
    const addLog = (line) => {
      const p = document.createElement('p'); p.textContent = `${nm(line.who).replace(/ · (IA|AI)$/, '')}: ${line.text}`;
      log.append(p); while (log.children.length > 2) log.firstChild.remove();
    };
    function syncSound() {
      soundBtn.setAttribute('aria-pressed', sound);
      soundLabel.innerHTML = sound ? bi('Quitar el sonido', 'Mute the call') : bi('Escuchar la llamada', 'Listen to the call');
    }
    syncSound();

    const p = player(steps, {
      tapHost: $(steps, '[data-tap-host]'),
      onSelect: (key) => { whose.innerHTML = bi(...WHOSE[key]); callcap.hidden = key !== 'llamada'; },
      scenes: {
        programa: {
          dur: () => 8200,
          async run(v, c) {
            await c.wait(400);
            await c.steps($$(v, '.days [data-step]'), 140);
            await c.wait(300);
            for (const sw of $$(v, '.cx-sw')) { await c.click(sw); sw.classList.add('is-in'); }
            await c.click(k(v, 'save')); c.away();
            c.show(k(v, 'toast')); await c.wait(2600); c.hide(k(v, 'toast'));
          },
        },
        llamada: {
          dur: (c) => {
            const lines = byLang[L()];
            const use = lines ? (c.st.auto && !sound ? lines.slice(0, 4) : lines) : [];
            return use.reduce((a, l) => a + l.dur * 1000 + 350, 600) || 8000;
          },
          async run(v, c) {
            const d = await data();
            log.innerHTML = ''; orb.classList.remove('is-talk');
            if (!d) { await c.wait(6000); return; }
            const use = c.st.auto && !sound ? d.lines.slice(0, 4) : d.lines;
            let clock = 0;
            await c.wait(500);
            for (const [i, line] of use.entries()) {
              const spans = words(line, i);
              orb.classList.add('is-talk');
              if (sound) {
                const a = aud; a.src = line.src + MEDIA_V;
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
            if (sound) { sound = false; syncSound(); }
          },
          still() {},
        },
        resumen: {
          dur: () => 7600,
          async run(v, c) {
            await c.wait(300);
            c.show(k(v, 'toast')); await c.wait(1100);
            await c.steps($$(v, '.sumcard [data-step]'), 650);
            await c.wait(3000);
          },
        },
      },
    });

    soundBtn.addEventListener('click', () => {
      sound = !sound; syncSound();
      const lines = byLang[L()];
      if (sound && lines) { aud.src = lines[0].src + MEDIA_V; aud.play().then(() => aud.pause()).catch(() => {}); } else aud.pause();
      if (RM) {
        p.choose('llamada');
        if (!sound) return;
        data().then((d) => {
          if (!d) return;
          let i = 0;
          const next = () => { if (!sound || i >= d.lines.length) { sound = false; syncSound(); return; }
            const l = d.lines[i]; caption.textContent = l.text; speaker.textContent = nm(l.who); i++;
            aud.src = l.src + MEDIA_V; aud.onended = next; aud.play().catch(() => { sound = false; syncSound(); }); };
          next();
        });
        return;
      }
      p.choose('llamada');
    });
    /* al cambiar de idioma la llamada vuelve a empezar en el idioma nuevo */
    document.addEventListener('langchange', () => {
      data(); aud.pause();
      if (RM) { sound = false; syncSound(); return; }
      if (p.st.key === 'llamada' && steps.classList.contains('cx-js')) p.restart();
    });
  }

  /* ---------- #temas: de qué platica ---------- */
  const TOPICS = [
    [['Medicinas', 'Medicine'], [['c', 'Doña Rosa, son las 8:30: es hora de su pastilla de la presión.', "Doña Rosa, it's 8:30: time for your blood pressure pill.", 'Ya me la tomé'], ['m', 'Ya me la tomé', 'I took it'], ['c', 'Muy bien. Ya le quedan pocas, ¿quiere que le avise a su hija para la receta?', "Very good. You're running low. Should I tell your daughter about the prescription?"], ['m', 'Ándale, sí, dile.', 'Yes, please, tell her.']], ['Confirmó su pastilla con un toque · pedir la receta', 'Confirmed her pill with one tap · refill the prescription']],
    [['La presión', 'Blood pressure'], [['c', '¿Se tomó la presión esta mañana?', 'Did you check your blood pressure this morning?'], ['m', 'Sí, salió en 130 y 80.', 'Yes, it was 130 over 80.'], ['c', 'Va muy bien, igual que ayer. Lo dejo anotado para su doctor.', "That's good, same as yesterday. I'll note it for your doctor."], ['m', 'Ay, qué bueno.', 'Oh, good.']], ['Presión 130/80 · estable', 'Blood pressure 130/80 · stable']],
    [['Citas médicas', 'Appointments'], [['c', 'El jueves a las once tiene cita con el cardiólogo. ¿Ya sabe quién la lleva?', 'Thursday at eleven you see the cardiologist. Do you know who is taking you?'], ['m', 'Mi hijo dijo que pasa por mí.', "My son said he'll pick me up."], ['c', 'Perfecto. El miércoles en la tarde se lo vuelvo a recordar.', "Perfect. I'll remind you again on Wednesday afternoon."], ['m', 'Gracias, mija, se me olvida todo.', 'Thank you, dear, I forget everything.']], ['Cita jueves 11:00 · la lleva su hijo', 'Appointment Thu 11:00 · her son takes her']],
    [['Cómo durmió', 'Sleep'], [['c', '¿Cómo durmió anoche?', 'How did you sleep last night?'], ['m', 'Mal, me dolió la rodilla toda la noche.', 'Badly, my knee hurt all night.'], ['c', 'Lo siento mucho. ¿Le había pasado antes?', "I'm so sorry. Has that happened before?"], ['m', 'Desde el lunes, pero no quise decir nada.', "Since Monday, but I didn't want to say anything."]], ['Durmió mal · dolor de rodilla desde el lunes', 'Slept badly · knee pain since Monday']],
    [['La comida', 'Food'], [['c', '¿Qué desayunó hoy?', 'What did you have for breakfast?'], ['m', 'Unos huevitos a la mexicana con frijoles.', 'Mexican-style eggs with beans.'], ['c', '¡Qué rico! Acuérdese de tomar agua, que hace calor.', "Delicious! Remember to drink water, it's hot today."], ['m', 'Sí, ahorita me sirvo un vaso.', "Yes, I'll pour myself a glass."]], ['Desayunó bien · recordarle el agua', 'Ate a good breakfast · remind her to drink water']],
    [['Los nietos', 'Grandkids'], [['c', '¿Cómo están los nietos?', 'How are the grandkids?'], ['m', '¡La chiquita ya camina! Me mandaron un video.', 'The little one is walking! They sent me a video.'], ['c', '¡Qué emoción! ¿Ya da sus pasitos sola?', 'How exciting! Is she walking on her own?'], ['m', 'Sí, hasta se fue derechito con su papá.', 'Yes, she walked straight to her dad.']], ['Ánimo: contenta · habló de los nietos', 'Mood: happy · talked about the grandkids']],
    [['El clima', 'Weather'], [['c', 'Dicen que esta noche va a bajar mucho la temperatura.', "They say it's going to get very cold tonight."], ['m', 'Ay, ¿sí? Pues saco la cobija gruesa.', "Oh really? I'll get the heavy blanket out."], ['c', 'Muy bien, y cierre la ventana de la cocina.', 'Good, and close the kitchen window.'], ['m', 'Sí, mija, ahorita la cierro.', "Yes, dear, I'll close it now."]], ['Aviso de frío · ya sacó la cobija', 'Cold warning · she got her blanket out']],
    [['El mercado', 'The market'], [['c', '¿Va a ir al mercado hoy?', 'Are you going to the market today?'], ['m', 'Sí, con la vecina, como a las doce.', 'Yes, with my neighbor, around noon.'], ['c', 'Qué bien. ¿Le recuerdo que compre su fruta?', 'Great. Should I remind you to buy fruit?'], ['m', 'Sí, que no se me olvide la papaya.', "Yes, don't let me forget the papaya."]], ['Sale al mercado con la vecina a las 12:00', 'Going to the market with her neighbor at noon']],
    [['La telenovela', 'Her telenovela'], [['c', '¿Vio el capítulo de anoche?', "Did you watch last night's episode?"], ['m', '¡Sí! Por fin le dijo la verdad.', 'Yes! She finally told him the truth.'], ['c', '¡No me diga! ¿Y qué hizo él?', 'No way! And what did he do?'], ['m', 'Se fue sin decir nada. Hoy no me lo pierdo.', "He left without a word. I'm not missing today's."]], ['Ánimo: contenta · se desveló con la novela', 'Mood: happy · stayed up with her show']],
    [['El futbol', 'Soccer'], [['c', '¿Vio el partido del domingo?', "Did you watch Sunday's game?"], ['m', '¡Claro! Ganamos dos a uno.', 'Of course! We won two to one.'], ['c', '¡Qué partidazo! ¿Lo vio con alguien?', 'What a game! Did you watch it with someone?'], ['m', 'Con mi compadre, aquí en la casa.', 'With my old friend, here at home.']], ['Ánimo: contenta · vio el futbol con su compadre', 'Mood: happy · watched soccer with a friend']],
  ];
  const topics = $(document, '[data-cx-topics]');
  if (topics) {
    const chips = k(topics, 'chips'), thread = k(topics, 'thread'), note = k(topics, 'note'), tname = k(topics, 'topicname');
    note.dataset.step = '';
    chips.innerHTML = TOPICS.map(([name], i) => `<button class="topic" type="button" role="tab" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-tab="t${i}">${bi(...name)}<i class="cx-prog"></i></button>`).join('');
    /* un 4.º dato en la línea = botón de respuesta rápida de WhatsApp (siempre en español: es el teléfono de Mamá) */
    const bubble = ([who, es, en, btn]) => {
      const row = document.createElement('div');
      row.className = 'b ' + (who === 'c' ? 'b--ai' : 'b--me');
      row.innerHTML = `${esc(es)}<span class="tr" data-l="en">${esc(en)}</span>` + (btn ? `<span class="wbtn">${esc(btn)}</span>` : '');
      return row;
    };
    const label = (i) => { tname.innerHTML = bi(...TOPICS[i][0]); note.innerHTML = bi(...TOPICS[i][2]); };
    const still = (i) => () => { thread.replaceChildren(...TOPICS[i][1].map(bubble)); label(i); };
    still(0)();
    const scenes = {};
    TOPICS.forEach(([, lines], i) => {
      scenes[`t${i}`] = {
        dur: () => lines.reduce((a, [, t]) => a + 700 + t.length * 22, 0) + 3600,
        async run(_, c) {
          thread.replaceChildren(); c.hide(note); label(i);
          await c.wait(400);
          let tapped = false;
          for (const line of lines) {
            if (tapped) { tapped = false; const b = bubble(line); thread.append(b); follow(b); await c.wait(line[1].length * 22); continue; }
            const dots = document.createElement('div');
            dots.className = 'b is-dots ' + (line[0] === 'c' ? 'b--ai' : 'b--me');
            dots.innerHTML = '<i></i><i></i><i></i>';
            thread.append(dots); follow(dots); await c.wait(700);
            const b = bubble(line); dots.replaceWith(b); follow(b); await c.wait(line[1].length * 22);
            const btn = $(b, '.wbtn');
            if (btn) { await c.wait(500); await c.click(btn); c.away(); btn.classList.add('is-done'); tapped = true; }
          }
          c.show(note); await c.wait(2800);
        },
        still: still(i),
      };
    });
    const stage = $(topics, '.cx-topic-stage');
    stage.dataset.view = 't0';
    player(topics, {
      scenes, tapHost: stage,
      onSelect: (key) => { stage.dataset.view = key; stage.hidden = false; if (RM) still(+key.slice(1))(); },
    });
  }

  /* ---------- #alertas: las notificaciones de la mañana, en bucle ---------- */
  const alert = $(document, '[data-cx-alert]');
  if (alert && !RM) {
    const items = $$(alert, '[data-step]');
    const pp = document.createElement('button');
    pp.type = 'button'; pp.className = 'cx-pp';
    pp.innerHTML = '<svg class="cx-pause" viewBox="0 0 12 12"><rect x="2" y="1.5" width="3" height="9" rx="1"/><rect x="7" y="1.5" width="3" height="9" rx="1"/></svg><svg class="cx-play" viewBox="0 0 12 12"><path d="M3 1.5v9l7.5-4.5z"/></svg>';
    alert.after(pp);
    let paused = false, visible = false, started = false;
    const sync = () => { pp.setAttribute('aria-pressed', paused); pp.setAttribute('aria-label', PAUSE[L()][paused ? 1 : 0]); };
    pp.addEventListener('click', () => { paused = !paused; sync(); }); sync();
    document.addEventListener('langchange', sync);
    const wait = (ms) => new Promise((res) => { let last = performance.now(); const tick = (t) => { const dt = Math.min(t - last, 250); last = t; if (!paused && visible && !document.hidden) ms -= dt; ms <= 0 ? res() : requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    const run = async () => {
      for (;;) {
        items.forEach((li) => li.classList.remove('is-in'));
        await wait(700);
        for (const li of items) { li.classList.add('is-in'); await wait(1500); }
        await wait(4500);
      }
    };
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !started) { started = true; alert.classList.add('cx-js'); run(); }
    }, { threshold: 0.3 }).observe(alert);
  }
})();
