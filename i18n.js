/* Idioma (ES/EN), formulario rápido del hero y lista de espera. Sin dependencias. */
(() => {
  const root = document.documentElement;
  const META = {
    es: {
      title: 'Apapachia: una llamada diaria con IA para tus papás y tus abuelos',
      desc: 'Apapachia es una inteligencia artificial que les llama todos los días a tus papás, tus abuelos y a los adultos mayores de tu familia en México, platica con ellos y les recuerda sus medicinas. Tú ves en la app cómo están.',
      sent: 'Listo, ya estás en la lista. Te escribimos cuando haya lugar para tu familia.',
      mail: 'Se abrió tu correo con tus datos. Envíalo y quedas en la lista.',
      fail: 'No se pudo enviar. Inténtalo otra vez en un momento.',
      sending: 'Enviando…',
      subject: 'Lista de espera de Apapachia',
    },
    en: {
      title: 'Apapachia: a daily AI call for your parents and grandparents',
      desc: 'Apapachia is an AI that calls your parents, grandparents and older loved ones in Mexico every day, chats with them in Spanish and reminds them of their medicine. You see how they are in the app.',
      sent: "You're on the list. We'll write when there's room for your family.",
      mail: 'Your email app opened with your details. Send it and you are on the list.',
      fail: "We couldn't send it. Please try again in a moment.",
      sending: 'Sending…',
      subject: 'Apapachia waitlist',
    },
  };
  const lang = () => root.dataset.lang === 'en' ? 'en' : 'es';

  function apply(l, save) {
    root.dataset.lang = l; root.lang = l;
    document.title = META[l].title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', META[l].desc);
    document.querySelectorAll('[data-es-placeholder]').forEach((el) => { el.placeholder = el.dataset[l + 'Placeholder']; });
    document.querySelectorAll('[data-es-aria-label]').forEach((el) => { el.setAttribute('aria-label', el.dataset[l + 'AriaLabel']); });
    document.querySelectorAll('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.setLang === l));
    if (save) { try { localStorage.setItem('apapachia-lang', l); } catch (e) {} }
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }
  document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => apply(b.dataset.setLang, true)));
  apply(lang(), false);

  /* hero: el correo pasa al formulario completo */
  const quick = document.querySelector('[data-quick]');
  const form = document.getElementById('form');
  quick?.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = quick.querySelector('input').value.trim();
    if (v) form.querySelector('#f-email').value = v;
    document.getElementById('lista').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setTimeout(() => form.querySelector('#f-name').focus({ preventScroll: true }), 500);
  });

  /* lista de espera: valida campo por campo; con data-endpoint hace POST, sin él abre el correo */
  if (!form) return;
  const status = form.querySelector('[data-status]');
  const say = (t, cls) => { status.textContent = t; status.className = 'status ' + (cls || ''); };
  const check = (input) => {
    const err = input.closest('.field').querySelector('.err');
    const ok = input.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()) : input.value.trim() !== '';
    input.setAttribute('aria-invalid', !ok);
    if (err) { err.hidden = ok; if (!err.id) err.id = input.id + '-err'; input.setAttribute('aria-describedby', err.id); }
    return ok;
  };
  form.querySelectorAll('input[required]').forEach((i) => i.addEventListener('blur', () => { if (i.value) check(i); }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const req = [...form.querySelectorAll('input[required]')];
    const bad = req.filter((i) => !check(i));
    if (bad.length) { bad[0].focus(); return; }
    const data = new FormData(form);
    const body = { nombre: data.get('nombre'), correo: data.get('correo'), whatsapp: data.get('whatsapp'), ciudad: data.get('ciudad'), para: data.getAll('para').join(', '), base: data.get('base') ? 'sí' : 'no', idioma: lang() };
    const url = form.dataset.endpoint;
    const btn = form.querySelector('button[type="submit"]');
    if (!url) {
      const text = Object.entries(body).map(([k, v]) => `${k}: ${v || '-'}`).join('\n');
      location.href = `mailto:hola@apapachia.com?subject=${encodeURIComponent(META[lang()].subject)}&body=${encodeURIComponent(text)}`;
      say(META[lang()].mail, 'is-ok');
      return;
    }
    btn.disabled = true; say(META[lang()].sending);
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); say(META[lang()].sent, 'is-ok');
    } catch (err) { say(META[lang()].fail, 'is-err'); }
    finally { btn.disabled = false; }
  });
})();
