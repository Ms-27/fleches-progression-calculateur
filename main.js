const distances = [
  { value: 18, label: "18 m", context: "Salle" },
  { value: 25, label: "25 m", context: "Entraînement extérieur" },
  { value: 30, label: "30 m", context: "Jeunes / fédéral" },
  { value: 50, label: "50 m", context: "Extérieur classique/poulies" },
  { value: 70, label: "70 m", context: "FITA olympique" },
];

const targetFaces = [
  { value: 40, label: "40 cm", context: "Salle 10 zones" },
  { value: 60, label: "60 cm", context: "Salle / extérieur" },
  { value: 80, label: "80 cm", context: "Fédéral" },
  { value: 122, label: "122 cm", context: "Extérieur classique" },
];

const progressionColors = [
  { id: "blanche", label: "Blanche", level: "Initiation" },
  { id: "noire", label: "Noire", level: "Consolidation" },
  { id: "bleue", label: "Bleue", level: "Intermédiaire" },
  { id: "rouge", label: "Rouge", level: "Solide" },
  { id: "jaune", label: "Jaune", level: "Confirmé" },
  { id: "bronze", label: "Bronze", level: "Extérieur 40 m" },
  { id: "argent", label: "Argent", level: "Extérieur 60 m" },
  { id: "or", label: "Or", level: "Extérieur 70 m" },
];

const progressionRules = {
  blanche: { distance: 10, target: 80 },
  noire: { distance: 15, target: 80 },
  bleue: { distance: 20, target: 80 },
  rouge: { distance: 25, target: 80 },
  jaune: { distance: 30, target: 80 },
  bronze: { distance: 40, target: 122 },
  argent: { distance: 60, target: 122 },
  or: { distance: 70, target: 122 },
};

const SCORE_TARGET = 280; // Score officiel requis sur 360
const TOTAL_ARROWS = 36; // 6 volées de 6 flèches
const MIN_EQUIVALENT_SCORE = 60;
const MAX_EQUIVALENT_SCORE = 360;

const distanceDifficulty = {
  10: 0.75,
  15: 0.82,
  18: 0.88,
  20: 0.92,
  25: 1.0,
  30: 1.08,
  40: 1.18,
  50: 1.28,
  60: 1.35,
  70: 1.4,
};

const targetDifficulty = {
  40: 1.2,
  60: 1.08,
  80: 1,
  122: 0.9,
};

const distanceSelect = document.querySelector("#distance-select");
const targetSelect = document.querySelector("#target-select");
const colorSelect = document.querySelector("#color-select");
const resultCaption = document.querySelector("#result-caption");
const resultScore = document.querySelector("#result-score");
const resultDetail = document.querySelector("#result-detail");
const resultAverage = document.querySelector("#result-average");
const tableBody = document.querySelector("#table-body");

function getDistanceDifficulty(distance) {
  if (!distance) return null;
  return distanceDifficulty[distance] ?? (1 + (distance - 25) * 0.004);
}

function getTargetDifficulty(target) {
  if (!target) return null;
  return targetDifficulty[target] ?? (80 / target) ** 0.2;
}

function computeEquivalentScore(colorId, distance, target) {
  const officialRequirement = progressionRules[colorId];
  if (!officialRequirement) return null;

  const officialDifficulty =
    getDistanceDifficulty(officialRequirement.distance) * getTargetDifficulty(officialRequirement.target);
  const userDifficulty = getDistanceDifficulty(distance) * getTargetDifficulty(target);

  if (!officialDifficulty || !userDifficulty) return SCORE_TARGET;

  const raw = SCORE_TARGET * (officialDifficulty / userDifficulty);
  const rounded = Math.round(raw / 5) * 5;
  return Math.min(MAX_EQUIVALENT_SCORE, Math.max(MIN_EQUIVALENT_SCORE, rounded));
}

function describeConfig(distance, target) {
  if (distance == null || target == null) return "—";
  return `${distance} m · ${target} cm`;
}

function formatAverage(score) {
  return (score / TOTAL_ARROWS).toFixed(1);
}

function updateResults() {
  const distance = Number(distanceSelect.value);
  const target = Number(targetSelect.value);
  const colorId = colorSelect.value;

  const selectedColor = progressionColors.find((entry) => entry.id === colorId);
  const officialRequirement = progressionRules[colorId];
  const score = computeEquivalentScore(colorId, distance, target);

  if (!selectedColor || score === null) {
    resultCaption.textContent = "Score minimal";
    resultScore.textContent = "—";
    resultDetail.textContent = "Sélectionnez vos paramètres pour afficher une estimation.";
    resultAverage.textContent = "—";
    return;
  }

  resultCaption.textContent = `Score minimal · Flèche ${selectedColor.label}`;
  resultScore.textContent = `${score} pts`;
  const userConfig = describeConfig(distance, target);
  const officialConfig = officialRequirement ? describeConfig(officialRequirement.distance, officialRequirement.target) : "—";
  const matchesRequirement =
    officialRequirement && officialRequirement.distance === distance && officialRequirement.target === target;

  resultDetail.textContent = matchesRequirement
    ? `Configuration officielle (${officialConfig}). Score à atteindre : ${score} points.`
    : `Pour reproduire la difficulté de la flèche ${selectedColor.label} (280 pts sur ${officialConfig}), il faut viser ${score} points sur ${userConfig}.`;
  resultAverage.textContent = `${formatAverage(score)} pts/flèche`;
}

function updateTable() {
  tableBody.innerHTML = progressionColors
    .map((color) => {
      const score = computeEquivalentScore(color.id, Number(distanceSelect.value), Number(targetSelect.value));
      const average = score ? formatAverage(score) : "—";
      const requirement = progressionRules[color.id];
      const requirementLabel = requirement ? describeConfig(requirement.distance, requirement.target) : "—";
      return `
        <tr>
          <td>${color.label}</td>
          <td><span class="tag">${color.level}</span></td>
          <td>${requirementLabel}</td>
          <td>${score ?? "—"} pts</td>
          <td>${average}</td>
        </tr>
      `;
    })
    .join("");
}

function handleChange() {
  updateResults();
  updateTable();
}

function init() {
  distanceSelect.value = distanceSelect.value || distances[0].value;
  targetSelect.value = targetSelect.value || targetFaces[0].value;
  colorSelect.value = colorSelect.value || progressionColors[0].id;

  distanceSelect.addEventListener("change", handleChange);
  targetSelect.addEventListener("change", handleChange);
  colorSelect.addEventListener("change", handleChange);

  handleChange();
}

init();
