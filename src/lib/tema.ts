/**
 * Modo claro ou noturno. Vai escrito no começo da página e roda antes de ela aparecer: ela já abre na cor certa e o
 * botão responde sem esperar o resto do JavaScript. Sem acesso à memória do navegador, a escolha vale só na página aberta.
 */
export const scriptDoTema = `(function () {
  var raiz = document.documentElement;
  function salvo() {
    try { return localStorage.getItem("tema"); } catch (e) { return null; }
  }
  // A escolha feita em outra aba, ou antes de voltar para esta página, vale aqui também.
  function acompanhar() {
    var modo = salvo();
    if (modo) raiz.classList.toggle("dark", modo === "escuro");
  }
  if (!salvo() && matchMedia("(prefers-color-scheme: dark)").matches) raiz.classList.add("dark");
  acompanhar();
  addEventListener("storage", acompanhar);
  addEventListener("pageshow", acompanhar);
  document.addEventListener("click", function (evento) {
    if (!evento.target.closest || !evento.target.closest("[data-tema]")) return;
    var escuro = raiz.classList.toggle("dark");
    try { localStorage.setItem("tema", escuro ? "escuro" : "claro"); } catch (e) {}
  });
})();`;
