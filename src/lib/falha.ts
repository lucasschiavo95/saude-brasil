// Quando um arquivo do site não chega, os botões e a busca ficam parados sem dizer nada. Este trecho vai dentro da
// própria página, porque não pode depender do arquivo que falhou.
export const scriptDaFalha = `(function(){var falhou=false;
function mostrar(){var aviso=document.getElementById("aviso-de-falha");if(falhou&&aviso)aviso.hidden=false}
addEventListener("error",function(evento){var alvo=evento.target;if(alvo&&alvo.tagName==="SCRIPT"&&alvo.src.indexOf("/_next/")>0){falhou=true;mostrar()}},true);
addEventListener("DOMContentLoaded",mostrar);
addEventListener("click",function(evento){if(evento.target.id==="carregar-de-novo")location.reload()})})()`;
