// Páginas internas (Outros projetos, Quem sou): topo, ilustrações, e-mail e botão de WhatsApp.
// Sem as bibliotecas de movimento da página principal: aqui é só leitura.
import { ligarTopo } from './topo.js';
import { desenho } from './desenhos.js';
import { preencherEmail } from './email.js';
import { ligarZap } from './contato.js';

ligarTopo();
document.querySelectorAll('[data-desenho]').forEach((el) => { el.innerHTML = '<svg viewBox="0 0 480 340" aria-hidden="true">' + desenho(el.dataset.desenho) + '</svg>'; });
preencherEmail();
ligarZap(document.querySelector('.chamada'));
