const WHATSAPP_NUMBER = "224613128271";

const FORMATIONS = {
  "Informatique / Programmation": {
    title: "Tes informations — Informatique / Programmation",
    fields: [
      { id: "nom", label: "Nom complet", type: "text", placeholder: "Ex: Mamadou Diallo", required: true },
      { id: "age", label: "Âge", type: "number", placeholder: "Ex: 22", required: true },
      { id: "ville", label: "Ville / quartier", type: "text", placeholder: "Ex: Conakry, Ratoma", required: true },
      { id: "whatsapp", label: "Numéro WhatsApp", type: "tel", placeholder: "Ex: 62X XX XX XX", required: true },
      { id: "niveau", label: "Ton niveau actuel", type: "chips", required: true,
        choices: ["Débutant complet", "Quelques notions"] },
      { id: "equipement", label: "Équipement disponible", type: "chips", required: true,
        choices: ["Smartphone seul", "PC seul", "Smartphone + PC"] },
      { id: "dispo", label: "Créneau préféré", type: "chips", required: true,
        choices: ["Matin", "Après-midi", "Soir"] },
      { id: "paiement", label: "Mode de paiement", type: "chips", required: true,
        choices: ["En 1 fois (200 000 GNF)", "En 2 tranches"] }
    ]
  },
  "Anglais": {
    title: "Tes informations — Anglais depuis le début",
    fields: [
      { id: "nom", label: "Nom complet", type: "text", placeholder: "Ex: Fatoumata Camara", required: true },
      { id: "age", label: "Âge", type: "number", placeholder: "Ex: 19", required: true },
      { id: "ville", label: "Ville / quartier", type: "text", placeholder: "Ex: Conakry, Matam", required: true },
      { id: "whatsapp", label: "Numéro WhatsApp", type: "tel", placeholder: "Ex: 62X XX XX XX", required: true },
      { id: "niveau", label: "Ton niveau actuel", type: "chips", required: true,
        choices: ["Je ne connais rien", "Je connais l'alphabet"] },
      { id: "dispo", label: "Créneau préféré", type: "chips", required: true,
        choices: ["Matin", "Après-midi", "Soir"] },
      { id: "paiement", label: "Mode de paiement", type: "chips", required: true,
        choices: ["En 1 fois (200 000 GNF)", "En 2 tranches"] }
    ]
  }
};

let state = { formation: null, answers: {} };

document.querySelectorAll(".details-toggle").forEach(btn => {
  btn.addEventListener("click", () => {
    const target = document.getElementById(btn.dataset.target);
    const isShown = target.classList.toggle("show");
    btn.textContent = isShown ? btn.dataset.less : btn.dataset.more;
  });
});

// ---- typed header ----
const typedEl = document.getElementById("typed");
const fullText = "inscription-formations";
let ti = 0;
(function type() {
  if (ti <= fullText.length) {
    typedEl.textContent = fullText.slice(0, ti);
    ti++;
    setTimeout(type, 55);
  }
})();

// ---- step navigation ----
function goToStep(n) {
  document.querySelectorAll(".step").forEach(s => s.classList.remove("active"));
  document.getElementById(`step-${n}`).classList.add("active");
  document.querySelectorAll(".crumb").forEach(c => {
    const step = Number(c.dataset.step);
    c.classList.remove("active", "done");
    if (step === n) c.classList.add("active");
    else if (step < n) c.classList.add("done");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---- step 1 : pick formation ----
const formationOptions = document.getElementById("formation-options");
const toStep2Btn = document.getElementById("to-step-2");

formationOptions.addEventListener("change", (e) => {
  if (e.target.name === "formation") {
    state.formation = e.target.value;
    toStep2Btn.disabled = false;
  }
});

toStep2Btn.addEventListener("click", () => {
  state.answers = {};
  buildStep2();
  goToStep(2);
});

// ---- step 2 : dynamic fields ----
const infoForm = document.getElementById("info-form");
const step2Title = document.getElementById("step2-title");
const toStep3Btn = document.getElementById("to-step-3");

function buildStep2() {
  const config = FORMATIONS[state.formation];
  step2Title.textContent = config.title;
  infoForm.innerHTML = "";

  config.fields.forEach(field => {
    const wrap = document.createElement("div");
    wrap.className = "field";

    const label = document.createElement("label");
    label.innerHTML = `${field.label} <span class="req">*</span>`;
    wrap.appendChild(label);

    if (field.type === "chips") {
      const row = document.createElement("div");
      row.className = "choice-row";
      field.choices.forEach(choice => {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = choice;
        chip.addEventListener("click", () => {
          row.querySelectorAll(".chip").forEach(c => c.classList.remove("selected"));
          chip.classList.add("selected");
          state.answers[field.id] = choice;
          checkStep2Valid();
        });
        row.appendChild(chip);
      });
      wrap.appendChild(row);
    } else {
      const input = document.createElement("input");
      input.type = field.type;
      input.placeholder = field.placeholder || "";
      input.id = `f-${field.id}`;
      input.addEventListener("input", () => {
        state.answers[field.id] = input.value.trim();
        checkStep2Valid();
      });
      wrap.appendChild(input);
    }

    infoForm.appendChild(wrap);
  });

  toStep3Btn.disabled = true;
}

function checkStep2Valid() {
  const config = FORMATIONS[state.formation];
  const allFilled = config.fields.every(f => {
    const v = state.answers[f.id];
    return v && v.length > 0;
  });
  toStep3Btn.disabled = !allFilled;
}

document.getElementById("back-1").addEventListener("click", () => goToStep(1));

toStep3Btn.addEventListener("click", () => {
  buildRecap();
  goToStep(3);
});

// ---- step 3 : recap + send ----
const recapEl = document.getElementById("recap");
const FIELD_LABELS_ORDER = ["nom", "age", "ville", "whatsapp", "niveau", "equipement", "dispo", "paiement"];
const FIELD_LABELS = {
  nom: "Nom", age: "Âge", ville: "Ville", whatsapp: "WhatsApp",
  niveau: "Niveau", equipement: "Équipement", dispo: "Créneau", paiement: "Paiement"
};

function buildMessage() {
  const lines = [`Bonjour, je souhaite m'inscrire à la formation *${state.formation}*`, ""];
  FIELD_LABELS_ORDER.forEach(id => {
    if (state.answers[id]) {
      lines.push(`${FIELD_LABELS[id]}: ${state.answers[id]}`);
    }
  });
  lines.push("", "Merci !");
  return lines.join("\n");
}

function buildRecap() {
  const msg = buildMessage();
  recapEl.innerHTML = `<span class="formation-line">${state.formation}</span>` +
    msg.split("\n").slice(2).join("\n");
}

document.getElementById("back-2").addEventListener("click", () => goToStep(2));

document.getElementById("send-whatsapp").addEventListener("click", () => {
  const msg = buildMessage();
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
});
