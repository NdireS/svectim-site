// Year in the footer
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

// Weak devices get a lighter blur (liquid-glass guidance)
if ((navigator.hardwareConcurrency || 8) <= 4 || matchMedia('(pointer: coarse)').matches) document.documentElement.classList.add('lite');

// Navbar turns to glass once the page scrolls
const nav = document.querySelector('[data-nav]');
if (nav) {
  const onScroll = () => nav.classList.toggle('glass', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// Escape closes the mobile menu and returns focus to its button
addEventListener('keydown', e => { if (e.key !== 'Escape') return; document.querySelectorAll('details[data-menu][open]').forEach(d => { d.open = false; d.querySelector('summary').focus(); }); });

// Close the mobile menu after choosing a link
document.querySelectorAll('details[data-menu] a').forEach(a => a.addEventListener('click', () => { a.closest('details').open = false; }));

// Scroll motion for words and headings. Skipped when the visitor asks for less motion.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const drifting = document.querySelectorAll('[data-drift]');
  let queued = false;
  const move = () => {
    queued = false;
    drifting.forEach(el => el.style.setProperty('--x', `${((el.parentElement.getBoundingClientRect().top - innerHeight / 2) * el.dataset.drift).toFixed(1)}px`));
  };
  if (drifting.length) { addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true }); move(); }
  const seen = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }));
  document.querySelectorAll('[data-rise]').forEach(el => seen.observe(el));
  document.documentElement.classList.add('motion');
}

// Welcome videos: only on wider screens, without data saver and without reduced motion.
// Each plays once while on screen and rests on its last frame; everyone else keeps the still picture.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData && matchMedia('(min-width: 768px)').matches && 'IntersectionObserver' in window) {
  document.querySelectorAll('[data-video]').forEach(figure => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return video.pause();
      if (!video.isConnected) { video.poster = figure.querySelector('img').currentSrc; video.src = figure.dataset.video; figure.append(video); }
      if (!video.ended) video.play().catch(() => video.remove()); // autoplay refused: the picture stays
    }, { threshold: 0.35 }).observe(figure);
  });
}

// "Which AI fits my business" (find.html) and the sample form it fills in (contact.html)
if (window.SVECTIM) {
  const { SECTORS, GOALS, recommend } = window.SVECTIM;
  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => { const el = document.createElement(tag); el.className = cls; if (text) el.textContent = text; return el; };
  const cap = t => t[0].toUpperCase() + t.slice(1);

  const finder = document.querySelector('[data-finder]');
  if (finder) {
    const sector = $('r-sector'), goal = $('r-goal');
    sector.replaceChildren(...SECTORS.map(x => new Option(x.phrase, x.id)));
    goal.replaceChildren(...GOALS.map(g => new Option(g.name, g.id)));
    const render = () => {
      const r = recommend(sector.value, goal.value);
      finder.querySelector('[data-rows]').replaceChildren(...r.rows.map(row => {
        const li = make('li', 'grid overflow-hidden rounded-btn border border-line bg-white md:grid-cols-2 md:rounded-none md:border-0');
        const ai = make('div', 'p-4');
        ai.append(make('p', 'label text-brand md:sr-only', 'On the AI shift'), make('h3', 'mt-1 text-[19px] md:mt-0', row.name), make('p', 'mt-1 text-[16px] text-ink-2', row.ai));
        const human = make('div', 'bg-ochre-50 p-4 md:border-l md:border-line');
        human.append(make('p', 'label text-ochre md:sr-only', 'Stays with your people'), make('p', 'mt-1 text-[16px] md:mt-0', row.human));
        li.append(ai, human);
        return li;
      }));
      finder.querySelector('[data-never]').textContent = r.never;
      finder.querySelector('[data-summary]').textContent = `Suggested: ${r.rows.map(x => x.name).join(', ')}.`;
      finder.querySelector('[data-use-roster]').href = `contact.html?sector=${sector.value}&goal=${goal.value}`;
    };
    sector.addEventListener('change', render);
    goal.addEventListener('change', render);
    finder.hidden = false;
    render();
  }

  const fSector = $('f-sector'), fGoal = $('f-goal'), message = $('f-msg');
  if (fSector) {
    // The form sends readable names; each option keeps its id for the suggestion.
    const options = items => [new Option('Choose one', ''), ...items.map(i => { const o = new Option(cap(i.name)); o.dataset.id = i.id; return o; })];
    fSector.replaceChildren(...options(SECTORS));
    fGoal.replaceChildren(...options(GOALS));
    const idOf = el => el.options[el.selectedIndex].dataset.id;
    let suggested = '';
    // never overwrite words the visitor typed themselves
    const writeMessage = text => { if (!message.value.trim() || message.value === suggested) message.value = text; suggested = text; };
    const fromChoices = () => { if (idOf(fSector) && idOf(fGoal)) writeMessage(recommend(idOf(fSector), idOf(fGoal)).message); };
    [fSector, fGoal].forEach(el => el.addEventListener('change', fromChoices));

    // Choices arriving from the finder or a service page. Only known ids are used.
    const query = new URLSearchParams(location.search);
    const pick = (el, id) => { const i = [...el.options].findIndex(o => o.dataset.id === id); if (id && i > 0) el.selectedIndex = i; };
    pick(fSector, query.get('sector'));
    pick(fGoal, query.get('goal'));
    fromChoices();
    const TOPICS = { replies: 'replies and bookings', social: 'social media', video: 'video and images', growth: 'websites and new clients', operations: 'payments and admin', training: 'AI training and rules', campus: 'online learning', 'private-ai': 'private AI on our own information' };
    const topic = query.get('topic');
    if (Object.hasOwn(TOPICS, topic)) writeMessage(`We would like a free sample about ${TOPICS[topic]}.`);
  }
}

// Forms -> Web3Forms. The access key is public by design; get it free at web3forms.com using svectim@outlook.com.
const WEB3FORMS_ACCESS_KEY = 'YOUR_WEB3FORMS_ACCESS_KEY';
const CONTACT_EMAIL = 'svectim@outlook.com';

document.querySelectorAll('form[data-web3]').forEach(form => {
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('button[type="submit"]');
  const say = (text, tone) => { status.textContent = text; status.dataset.tone = tone; };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = [...form.querySelectorAll('[required]')].find(el => !el.value.trim() || !el.checkValidity());
    if (bad) { say(`Please complete "${bad.dataset.label}".`, 'error'); bad.focus(); return; }
    const reach = [...form.querySelectorAll('[data-reach]')];
    if (reach.length) {
      const wrong = reach.find(el => el.value.trim() && !el.checkValidity());
      if (wrong) { say(`Please check "${wrong.dataset.label}".`, 'error'); wrong.focus(); return; }
      if (!reach.some(el => el.value.trim())) { say('Please give a phone or WhatsApp number, or an email.', 'error'); reach[0].focus(); return; }
    }

    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return; // spam honeypot ticked: drop silently
    const subject = `${form.dataset.subject}: ${data.organisation || data.name}`;

    // Until the key is set, hand the message to the visitor's email app so nothing is lost.
    if (WEB3FORMS_ACCESS_KEY.startsWith('YOUR_')) {
      const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join('\n');
      location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      say(`Your email app should open with your message ready. If it does not, email ${CONTACT_EMAIL}.`, 'info');
      return;
    }

    button.disabled = true;
    say('Sending…', 'info');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: WEB3FORMS_ACCESS_KEY, subject, from_name: 'SVECTIM website', ...data }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`);
      form.reset();
      say('Thank you. We will reply within one working day.', 'ok');
    } catch {
      say(`We could not send your message. Please email ${CONTACT_EMAIL} directly.`, 'error');
    } finally {
      button.disabled = false;
    }
  });
});
