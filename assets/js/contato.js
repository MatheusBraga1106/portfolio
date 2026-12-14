// Parte final da página: o ponto de luz da infraestrutura, a entrada do contato, o botão redondo que copia
// o e-mail (atraído pelo mouse) e o botão flutuante de WhatsApp, que some quando o contato está na tela.
import { noVisivel } from './rolagem.js';
import { preencherEmail } from './email.js';

/** Esconde o botão flutuante enquanto o alvo (o contato, com o botão grande) está na tela. */
export function ligarZap(alvo = document.getElementById('contato')) {
  const zap = document.getElementById('zap');
  if (!zap || !alvo || !('IntersectionObserver' in window)) return;
  new IntersectionObserver((es) => zap.classList.toggle('fora', es[0].isIntersecting), { threshold: 0.15 }).observe(alvo);
}

export function iniciarContato() {
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toque = matchMedia('(pointer: coarse)').matches;
  const G = !!window.gsap;

  preencherEmail();
  ligarZap();

  if (G && !reduzido && innerWidth > 760 && document.getElementById('pkt')) {
    gsap.fromTo('#pkt', { left: '10%' }, { left: '90%', duration: 2.4, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.5 });
  }
  if (G) {
    noVisivel('.ct h2', () => gsap.fromTo('.ct h2', { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: 'power4.out', clearProps: 'transform,opacity' }));
  }

  const botao = document.getElementById('mag'), email = document.getElementById('mail');
  if (!botao || !email) return;
  if (!toque && G && !reduzido) {
    const mx = gsap.quickTo(botao, 'x', { duration: 0.4, ease: 'power3' }), my = gsap.quickTo(botao, 'y', { duration: 0.4, ease: 'power3' });
    document.querySelector('.ct').addEventListener('pointermove', (e) => {
      const r = botao.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < 240) { mx(dx * 0.35); my(dy * 0.35); } else { mx(0); my(0); }
    });
  }
  // duas linhas, mas com espaço entre elas para o leitor de tela
  const rotulo = (a, b) => { botao.innerHTML = '<span>' + a + '</span> <span>' + b + '</span>'; };
  botao.addEventListener('click', () => {
    const selecionar = () => { const r = document.createRange(); r.selectNodeContents(email); const s = getSelection(); s.removeAllRanges(); s.addRange(r); rotulo('Selecionado', 'Ctrl+C'); };
    try { navigator.clipboard.writeText(email.textContent).then(() => { rotulo('E-mail', 'copiado'); }, selecionar); } catch { selecionar(); }
  });
}
