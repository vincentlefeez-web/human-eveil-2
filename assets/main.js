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

// Consigne de respiration synchronisée avec le cercle (cycle de 10 s)
const consigne = document.querySelector(".consigne span");
const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

// Année du pied de page
document.querySelectorAll(".annee").forEach((el) => (el.textContent = new Date().getFullYear()));
