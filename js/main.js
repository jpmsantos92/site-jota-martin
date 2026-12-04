/* Jota Martin – Síndico Profissional | scripts do site */
(function () {
  "use strict";

  const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Ano no rodapé ---------- */
  const ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Cabeçalho muda ao rolar ---------- */
  const topo = document.getElementById("topo");
  const aoRolar = () => topo.classList.toggle("rolou", window.scrollY > 30);
  aoRolar();
  window.addEventListener("scroll", aoRolar, { passive: true });

  /* ---------- Menu de celular ---------- */
  const menuBtn = document.querySelector(".menu-btn");
  const menu = document.getElementById("menu");
  const fecharMenu = () => {
    menu.classList.remove("aberto");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menu");
    document.body.style.overflow = "";
  };
  menuBtn.addEventListener("click", () => {
    const abrir = !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", abrir);
    menuBtn.setAttribute("aria-expanded", String(abrir));
    menuBtn.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    document.body.style.overflow = abrir ? "hidden" : "";
  });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", fecharMenu));

  /* ---------- Item do menu ativo conforme a seção ---------- */
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const secoes = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const obsMenu = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  secoes.forEach((s) => obsMenu.observe(s));

  /* ---------- Animação de entrada ---------- */
  const revelar = document.querySelectorAll(".revelar");
  if ("IntersectionObserver" in window && !reduzMovimento) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visivel");
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    revelar.forEach((el, i) => {
      el.style.transitionDelay = (i % 3) * 90 + "ms";
      obs.observe(el);
    });
  } else {
    revelar.forEach((el) => el.classList.add("visivel"));
  }

  /* ---------- Serviços: painel de detalhes ---------- */
  const grade = document.getElementById("servicos-grade");
  const painel = document.getElementById("servico-painel");
  const conteudo = document.getElementById("painel-conteudo");
  const btnFechar = painel.querySelector(".painel__fechar");
  const cards = [...grade.querySelectorAll(".servico")];
  const celular = window.matchMedia("(max-width: 860px)");
  const TEMPO = reduzMovimento ? 0 : 450;
  let ativo = null;

  function posicionarPainel() {
    if (!ativo) return;
    if (celular.matches) {
      // no celular, o painel abre logo abaixo do card tocado
      ativo.after(painel);
    } else {
      // no computador, abre abaixo da linha de cards, com a seta no card clicado
      grade.appendChild(painel);
      const g = grade.getBoundingClientRect();
      const c = ativo.getBoundingClientRect();
      painel.style.setProperty("--seta", (c.left - g.left + c.width / 2) + "px");
    }
  }

  function preencher(card) {
    const tpl = document.getElementById("tpl-" + card.dataset.servico);
    conteudo.innerHTML = "";
    conteudo.appendChild(tpl.content.cloneNode(true));
    painel.setAttribute("aria-label", card.querySelector(".servico__titulo").textContent.trim());
  }

  function marcar(card) {
    cards.forEach((c) => c.setAttribute("aria-expanded", String(c === card)));
    grade.classList.toggle("tem-ativo", !!card);
  }

  function rolarAtePainel() {
    const r = painel.getBoundingClientRect();
    const faltando = r.bottom - window.innerHeight;
    if (faltando > 0) {
      window.scrollBy({ top: Math.min(faltando + 24, r.top - 90), behavior: reduzMovimento ? "auto" : "smooth" });
    }
  }

  function abrir(card) {
    const jaAberto = painel.classList.contains("aberto");
    const mudouDeLugar = celular.matches && ativo && ativo !== card;
    ativo = card;
    marcar(card);

    if (jaAberto && !mudouDeLugar) {
      // troca de conteúdo com o painel já aberto
      conteudo.classList.remove("visivel");
      setTimeout(() => {
        preencher(card);
        posicionarPainel();
        conteudo.classList.add("visivel");
      }, reduzMovimento ? 0 : 200);
      return;
    }

    preencher(card);
    painel.classList.remove("aberto");
    conteudo.classList.remove("visivel");
    painel.hidden = false;
    posicionarPainel();
    void painel.offsetHeight; // força o navegador a aplicar o estado inicial
    painel.classList.add("aberto");
    setTimeout(() => conteudo.classList.add("visivel"), reduzMovimento ? 0 : 150);
    setTimeout(rolarAtePainel, TEMPO);
  }

  function fechar() {
    if (!ativo) return;
    const card = ativo;
    ativo = null;
    marcar(null);
    conteudo.classList.remove("visivel");
    painel.classList.remove("aberto");
    setTimeout(() => { if (!ativo) painel.hidden = true; }, TEMPO);
    card.focus({ preventScroll: true });
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => (card === ativo ? fechar() : abrir(card)));
  });
  btnFechar.addEventListener("click", fechar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });
  window.addEventListener("resize", posicionarPainel);
})();
