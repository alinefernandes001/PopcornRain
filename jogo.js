const canvas = document.getElementById("jogo");
const ctx = canvas.getContext("2d");
const L = canvas.width;
const A = canvas.height;
const BALDE = { largura: 80, altura: 55, y: A - 75 };

let estado = "inicio"; // inicio, jogando ou fim
let baldeX, itens, pontos, vidas, espera;
let recorde = 0;
let fimEm = 0;
const teclas = {};

try { recorde = Number(localStorage.getItem("recorde-pipoca")) || 0; } catch (e) {}

function reiniciar() {
  baldeX = L / 2;
  itens = [];
  pontos = 0;
  vidas = 3;
  espera = 0;
}

function comecar() {
  // Pequena pausa para não reiniciar sem querer ao perder
  if (estado === "jogando" || performance.now() - fimEm < 500) return;
  reiniciar();
  estado = "jogando";
}

function terminar() {
  estado = "fim";
  fimEm = performance.now();
  if (pontos > recorde) {
    recorde = pontos;
    try { localStorage.setItem("recorde-pipoca", recorde); } catch (e) {}
  }
}

function limitarBalde() {
  const metade = BALDE.largura / 2;
  baldeX = Math.max(metade, Math.min(L - metade, baldeX));
}

function atualizar(dt) {
  if (teclas.ArrowLeft) baldeX -= 420 * dt;
  if (teclas.ArrowRight) baldeX += 420 * dt;
  limitarBalde();

  espera -= dt;
  if (espera <= 0) {
    itens.push({
      x: 20 + Math.random() * (L - 40),
      y: -20,
      queimado: Math.random() < 0.3,
      velocidade: 160 + Math.min(pontos * 5, 300)
    });
    espera = Math.max(0.35, 0.9 - pontos * 0.01);
  }

  itens = itens.filter(item => {
    item.y += item.velocidade * dt;
    const pegou = item.y > BALDE.y && item.y < BALDE.y + BALDE.altura &&
      Math.abs(item.x - baldeX) < BALDE.largura / 2 + 8;
    if (pegou) {
      if (item.queimado) vidas--;
      else pontos++;
    }
    return !pegou && item.y < A + 20;
  });

  if (vidas <= 0) terminar();
}

function circulo(x, y, raio, cor) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(x, y, raio, 0, Math.PI * 2);
  ctx.fill();
}

function texto(frase, y, tamanho) {
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${tamanho}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(frase, L / 2, y);
}

function desenhar() {
  ctx.fillStyle = "#5b3a8c";
  ctx.fillRect(0, 0, L, A);

  for (const item of itens) {
    if (item.queimado) {
      circulo(item.x, item.y, 11, "#1a1010");
      circulo(item.x - 3, item.y - 3, 3, "#e2622b");
    } else {
      circulo(item.x - 7, item.y, 9, "#fff6d6");
      circulo(item.x + 7, item.y, 9, "#fff6d6");
      circulo(item.x, item.y - 7, 9, "#ffffff");
      circulo(item.x, item.y + 3, 5, "#f5c542");
    }
  }

  const faixa = BALDE.largura / 5;
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#ffffff" : "#e04545";
    ctx.fillRect(baldeX - BALDE.largura / 2 + i * faixa, BALDE.y, faixa, BALDE.altura);
  }

  ctx.fillStyle = "#fff";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`Pontos: ${pontos}`, 15, 30);
  ctx.textAlign = "right";
  ctx.fillText(`Vidas: ${vidas}`, L - 15, 30);

  if (estado !== "jogando") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(0, 0, L, A);
    texto(estado === "fim" ? "Fim de jogo!" : "Popcorn Rain", 230, 36);
    if (estado === "fim") texto(`Pontos: ${pontos}  |  Recorde: ${recorde}`, 280, 20);
    else texto("Pegue as pipocas, evite os queimados", 280, 18);
    texto("Toque ou aperte Enter", 340, 20);
  }
}

function moverPara(evento) {
  const area = canvas.getBoundingClientRect();
  baldeX = (evento.clientX - area.left) * (L / area.width);
  limitarBalde();
}

canvas.addEventListener("pointerdown", e => { comecar(); moverPara(e); });
canvas.addEventListener("pointermove", moverPara);
addEventListener("keydown", e => {
  teclas[e.key] = true;
  if (e.key === "Enter") comecar();
});
addEventListener("keyup", e => { teclas[e.key] = false; });

let anterior = performance.now();
function ciclo(agora) {
  const dt = Math.min((agora - anterior) / 1000, 0.05);
  anterior = agora;
  if (estado === "jogando") atualizar(dt);
  desenhar();
  requestAnimationFrame(ciclo);
}

reiniciar();
fimEm = -1000;
requestAnimationFrame(ciclo);
