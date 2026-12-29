const U = id => `https://images.unsplash.com/photo-${id}?w=600&q=70&auto=format&fit=crop`;
const MENU = {
  "Cafés quentes": [
    ["Espresso", "Dose dupla, corpo denso e final de chocolate.", "9", "1510707577719-ae7c14805e3a"],
    ["Cappuccino", "Espresso, leite vaporizado e espuma sedosa.", "16", "1572442388796-11668a67e53d"],
    ["Latte da casa", "Leite cremoso com toque de baunilha.", "17", "1495474472287-4d71bcdd2085"],
    ["Coado na hora", "Método V60 com o grão do dia.", "14", "1509042239860-f550ce710b93"]
  ],
  "Gelados": [
    ["Cold brew", "Extraído a frio por 18 horas. Suave e sem amargor.", "18", "1517701604599-bb29b565090c"],
    ["Espresso tônica", "Espresso sobre água tônica e casca de laranja.", "19", "1461023058943-07fcbe16d735"]
  ],
  "Doces e salgados": [
    ["Croissant de manteiga", "Folhado, assado a cada manhã.", "15", "1555507036-ab1f4038808a"],
    ["Bolo de cenoura", "Com calda de chocolate meio amargo.", "13", "1578985545062-69928b1d9587"],
    ["Pão de queijo", "Mineiro, crocante por fora e macio por dentro.", "10", "1509440159596-0249088772ff"]
  ]
};
const $ = s => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (still) document.documentElement.classList.add("static");
const clamp = v => Math.min(1, Math.max(0, v));

const nav = $("#nav"), bg = $("#heroBg"), tabs = $("#tabs"), track = $("#grid"), card = $("#cardapio");
const mani = $("#mani"), sobre = $("#sobre"), simg = $(".sobre-img");
const facts = [...document.querySelectorAll(".fatos li")];
let dist = 0, tick = false;

// altura da seção do cardápio = quanto a faixa precisa andar + 1 tela
function measure() {
  if (still) return;
  dist = Math.max(0, track.offsetWidth - innerWidth);
  card.style.height = dist + innerHeight + "px";
}

function show(cat) {
  [...tabs.children].forEach(b => b.setAttribute("aria-selected", b.textContent === cat));
  track.innerHTML = MENU[cat].map(([n, d, p, id], i) => `
    <article class="item" style="animation-delay:${i * 60}ms">
      <div class="ph"><img src="${U(id)}" alt="${n}" loading="lazy" onerror="this.remove()"></div>
      <div class="tx"><h3>${n}<span>R$ ${p}</span></h3><p>${d}</p></div>
    </article>`).join("");
  measure(); update();
}
Object.keys(MENU).forEach(c => {
  const b = document.createElement("button");
  b.textContent = c; b.setAttribute("role", "tab");
  b.onclick = () => show(c);
  tabs.append(b);
});

// manifesto: cada palavra vira um <span> que acende conforme a rolagem
let words = [];
if (!still) {
  mani.innerHTML = mani.textContent.split(" ").map(w => `<span class="w">${w}</span>`).join(" ");
  words = [...mani.querySelectorAll(".w")];
}

// imagem do hero com fallback para o degradê
const im = new Image();
im.onload = () => bg.style.backgroundImage = `url(${bg.dataset.img})`;
im.src = bg.dataset.img;

// UM único handler de scroll cuida de tudo (throttle com rAF)
function update() {
  tick = false;
  const y = scrollY, vh = innerHeight;
  nav.classList.toggle("solid", y > 40);
  if (still) return;

  if (y < vh) bg.style.transform = `translate3d(0,${y * .25}px,0)`;

  let r = mani.getBoundingClientRect();
  if (r.bottom > 0 && r.top < vh) {
    const p = clamp((vh * .8 - r.top) / (r.height * 1.2 + vh * .2));
    words.forEach((w, i) => w.style.opacity = (.15 + .85 * clamp(p * words.length * 1.1 - i)).toFixed(2));
  }

  r = sobre.getBoundingClientRect();
  if (r.bottom > 0 && r.top < vh) {
    const p = clamp(-r.top / (r.height - vh));
    simg.style.transform = `scale(${(.55 + .45 * clamp(p / .4)).toFixed(3)})`;
    const k = Math.min(2, Math.floor(p * 3));
    facts.forEach((f, i) => f.classList.toggle("on", i === k));
  }

  r = card.getBoundingClientRect();
  if (r.bottom > 0 && r.top < vh && dist) {
    const p = clamp(-r.top / (r.height - vh));
    track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
  }
}
addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
addEventListener("resize", () => { measure(); update(); });

show(Object.keys(MENU)[0]);
