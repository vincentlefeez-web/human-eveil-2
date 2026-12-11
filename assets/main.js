const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Menu mobile
const btn = document.querySelector(".menu-btn");
const nav = document.querySelector(".nav");
if (btn && nav) {
  btn.addEventListener("click", () => {
    const ouvert = nav.classList.toggle("ouvert");
    btn.setAttribute("aria-expanded", String(ouvert));
    btn.textContent = ouvert ? "Fermer" : "Menu";
  });
}

// En-tête qui se resserre + barre de progression de lecture
const entete = document.querySelector(".entete");
const barre = document.querySelector(".progression");
const auDefilement = () => {
  const y = window.scrollY;
  entete?.classList.toggle("reduit", y > 40);
  if (barre) {
    const max = document.documentElement.scrollHeight - innerHeight;
    barre.style.scale = `${max > 0 ? y / max : 0} 1`;
  }
};
addEventListener("scroll", auDefilement, { passive: true });
auDefilement();

// Titre du héros révélé mot à mot
const heros = document.querySelector(".heros");
const titre = heros?.querySelector("h1");
if (titre) {
  const mots = titre.textContent.trim().split(/\s+/);
  titre.setAttribute("aria-label", titre.textContent.trim());
  titre.innerHTML = mots.map((m, i) => `<span class="mot" aria-hidden="true" style="transition-delay:${i * 70}ms">${m}</span>`).join(" ");
  requestAnimationFrame(() => requestAnimationFrame(() => heros.classList.add("pret")));
}

// Consigne de respiration synchronisée avec le cercle du héros (cycle de 10 s)
const consigne = document.querySelector(".consigne span");
if (consigne && !calme) {
  const phases = [["Inspire", 4000], ["Retiens", 1000], ["Expire", 5000]];
  let i = 0;
  const suivant = () => {
    consigne.textContent = phases[i][0];
    setTimeout(suivant, phases[i][1]);
    i = (i + 1) % phases.length;
  };
  suivant();
}

// Exercice « Respirer une minute »
const dlg = document.querySelector("dialog.respiration");
if (dlg) {
  const bulle = dlg.querySelector(".bulle");
  const compteur = dlg.querySelector(".compteur");
  let minuteurs = [];
  const stop = () => { minuteurs.forEach(clearTimeout); minuteurs = []; };
  const cycle = (n) => {
    if (n > 6) { bulle.textContent = "Bravo"; dlg.classList.add("termine"); return; }
    compteur.textContent = `Respiration ${n} sur 6`;
    bulle.className = "bulle gonfle"; bulle.textContent = "Inspire";
    minuteurs.push(setTimeout(() => { bulle.className = "bulle degonfle"; bulle.textContent = "Expire"; }, 4000));
    minuteurs.push(setTimeout(() => cycle(n + 1), 10000));
  };
  document.querySelectorAll("[data-respirer]").forEach((b) => b.addEventListener("click", () => {
    dlg.classList.remove("termine");
    bulle.className = "bulle"; bulle.textContent = "Prête ?";
    dlg.showModal();
    minuteurs.push(setTimeout(() => cycle(1), 1200));
  }));
  dlg.querySelectorAll(".fermer, .fin button").forEach((b) => b.addEventListener("click", () => dlg.close()));
  dlg.addEventListener("close", stop);
}

// Apparitions au défilement
const aObserver = document.querySelectorAll("[data-revele], .confusions");
if ("IntersectionObserver" in window && !calme) {
  const io = new IntersectionObserver((entrees) => entrees.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
  }), { threshold: 0.2 });
  aObserver.forEach((el) => io.observe(el));
} else {
  aObserver.forEach((el) => el.classList.add("visible"));
}

// Sélecteur « Où en es-tu ? »
document.querySelectorAll(".selecteur").forEach((liste) => {
  const onglets = [...liste.querySelectorAll("[role=tab]")];
  const choisir = (o) => {
    onglets.forEach((x) => {
      const actif = x === o;
      x.setAttribute("aria-selected", String(actif));
      x.tabIndex = actif ? 0 : -1;
      const p = document.getElementById(x.getAttribute("aria-controls"));
      p.hidden = !actif;
      if (actif) { p.classList.remove("entre"); void p.offsetWidth; p.classList.add("entre"); }
    });
  };
  onglets.forEach((o, i) => {
    o.addEventListener("click", () => choisir(o));
    o.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = onglets[(i + d + onglets.length) % onglets.length]; n.focus(); choisir(n); }
    });
  });
});

// Galerie : léger effet de profondeur
const imgs = document.querySelectorAll(".galerie img");
if (imgs.length && !calme && matchMedia("(min-width: 761px)").matches) {
  const parallaxe = () => imgs.forEach((img, i) => {
    const r = img.parentElement.getBoundingClientRect();
    const t = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    img.style.transform = `translateY(${-8 - t * (i % 2 ? 14 : 8)}%)`;
  });
  addEventListener("scroll", parallaxe, { passive: true });
  parallaxe();
}

// Compte à rebours jusqu'au prochain live EURÊKA (mardi 18 h 30, heure de Paris)
const rebours = document.querySelector(".rebours");
if (rebours) {
  const statut = document.querySelector(".statut-live");
  const maintenantParis = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const jours = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { j: jours[p.weekday], s: +p.hour * 3600 + +p.minute * 60 + +p.second };
  };
  const debut = 18 * 3600 + 30 * 60, duree = 90 * 60;
  const tic = () => {
    const { j, s } = maintenantParis();
    const enCours = j === 2 && s >= debut && s < debut + duree;
    statut.hidden = !enCours;
    rebours.hidden = enCours;
    let reste = ((2 - j + 7) % 7) * 86400 + debut - s;
    if (reste <= 0) reste += 7 * 86400;
    const v = [Math.floor(reste / 86400), Math.floor(reste % 86400 / 3600), Math.floor(reste % 3600 / 60), reste % 60];
    rebours.querySelectorAll("strong").forEach((el, i) => (el.textContent = String(v[i]).padStart(2, "0")));
  };
  tic();
  setInterval(tic, 1000);
}

// Formulaire de contact : ouvre la messagerie avec le message prérempli
const form = document.querySelector("#form-contact");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const sujet = `Prise de contact – ${d.get("prenom")} ${d.get("nom")}`;
    const corps = `${d.get("message")}\n\n${d.get("prenom")} ${d.get("nom")}\n${d.get("email")}`;
    window.location.href = `mailto:support@humaneveil.com?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
    form.querySelector(".confirmation").hidden = false;
  });
}

document.querySelectorAll(".annee").forEach((el) => (el.textContent = new Date().getFullYear()));
