/* Zara-IA: assistente por palavras-chave, roda no navegador (sem chave de API). */
(() => {
  const dados = window.ZARA_DADOS || [];
  const clean = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/e-/g, 'e').replace(/[^a-z0-9]+/g, ' ').trim();
  const answer = (question) => {
    const normalized = clean(question);
    if (/^(sim|sim por favor|quero|quero sim|mais|me conta mais|conta mais|pode|pode sim|continua|continue|claro|claro que sim|manda|isso|pode contar|explica melhor)$/.test(normalized)) {
      if (lastTopic && lastTopic.detail && !lastTopicExpanded) {
        lastTopicExpanded = true;
        return {
          text: lastTopic.detail,
          followUp: 'Ficou alguma dúvida ou quer conhecer outra parte da história do Erick?'
        };
      }
      return {
        text: 'Claro! 😊 Posso puxar o fio da experiência profissional, dos cursos, das ferramentas ou do objetivo do Erick.',
        followUp: 'Qual desses assuntos combina mais com o que você quer saber?'
      };
    }

    const words = normalized.split(' ');
    let best = null, top = 0;
    dados.forEach(([keys, text, followUp, detail]) => {
      // palavras curtas exigem igualdade; as longas aceitam variações (plural, conjugação)
      const score = keys.split(' ').reduce((sum, k) => sum + (words.some((w) => (k.length < 5 ? w === k : w.startsWith(k))) ? k.length : 0), 0);
      if (score > top) { top = score; best = { text, followUp, detail }; }
    });
    if (best) {
      lastTopic = best;
      lastTopicExpanded = false;
      return best;
    }
    lastTopic = null;
    lastTopicExpanded = false;
    return {
      text: 'Essa informação não está no portfólio — e prefiro não inventar, combinado? Posso falar sobre experiência, formação, ferramentas, interesses ou contato.',
      followUp: 'O que você gostaria de descobrir primeiro?'
    };
  };

  document.body.insertAdjacentHTML('beforeend', `
    <button class="zara-toggle" type="button" aria-label="Abrir Zara-IA" aria-expanded="false" aria-controls="zara-panel"><img src="assets/images/zara.jpg" alt="" width="60" height="60"></button>
    <div class="zara-panel" id="zara-panel" role="dialog" aria-label="Zara-IA" hidden>
      <div class="zara-head"><div class="zara-brand"><img src="assets/images/zara.jpg" alt="" width="38" height="38"><strong>Zara-IA</strong></div><button type="button" class="zara-close" aria-label="Fechar">×</button></div>
      <div class="zara-log" aria-live="polite"></div>
      <div class="zara-chips">${['Sobre o Erick', 'Experiência', 'Formação', 'Ferramentas', 'Objetivo', 'Contato'].map((c) => `<button type="button">${c}</button>`).join('')}</div>
      <form class="zara-form"><input aria-label="Sua pergunta" placeholder="Pergunte sobre o Erick" maxlength="200" autocomplete="off"><button type="submit">Enviar</button></form>
    </div>`);
  const $ = (s) => document.querySelector(s);
  const toggle = $('.zara-toggle'), panel = $('.zara-panel'), log = $('.zara-log'), input = $('.zara-form input');
  const navChat = $('.nav-chat');
  const thanks = [
    'Obrigada por perguntar! 😊',
    'Valeu pela curiosidade! Ela move montanhas — e planilhas. 😄',
    'Obrigada! Prometo ir direto ao ponto, sem reunião que podia ser e-mail. 😉',
    'Valeu por perguntar! Se quiser, conto mais — sem precisar abrir uma planilha. 😄'
  ];
  let replyCount = 0, lastTopic = null, lastTopicExpanded = false;
  const say = (text, who) => {
    const p = document.createElement('p');
    p.className = `zara-msg ${who}`;
    p.textContent = text;
    log.append(p);
    log.scrollTop = who === 'bot' ? p.offsetTop - log.offsetTop - 40 : log.scrollHeight;
  };
  const ask = (q) => {
    say(q, 'user');
    const response = answer(q);
    const gratitude = thanks[replyCount % thanks.length];
    replyCount += 1;
    say(`${response.text}\n\n${response.followUp}\n\n${gratitude}`, 'bot');
  };
  const open = (state) => {
    panel.hidden = !state;
    toggle.setAttribute('aria-expanded', String(state));
    if (navChat) navChat.setAttribute('aria-expanded', String(state));
    if (state && !log.children.length) say('Oi! Sou a Zara-IA, assistente do Erick. Obrigada por aparecer! 😊 Posso contar sobre a trajetória, os cursos e as ferramentas dele. O que te trouxe por aqui?', 'bot');
    (state ? input : toggle).focus();
  };
  toggle.addEventListener('click', () => open(panel.hidden));
  if (navChat) {
    navChat.addEventListener('click', () => {
      const navigation = $('.primary-navigation'), menuButton = $('.menu-toggle');
      if (navigation) navigation.classList.remove('is-open');
      if (menuButton) {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Abrir menu');
      }
      open(true);
    });
  }
  $('.zara-close').addEventListener('click', () => open(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) open(false); });
  document.querySelectorAll('.zara-chips button').forEach((b) => b.addEventListener('click', () => ask(b.textContent)));
  $('.zara-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) ask(q);
    input.value = '';
  });
})();
