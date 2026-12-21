// --- LIFESIM EXPANSION: LOCATION, FAMILY, GF, EDUCATION & BASKETBALL ---
const LOCATIONS = [
  { country: "USA", state: "Pennsylvania", city: "Allentown" },
  { country: "USA", state: "New Mexico", city: "Truth or Consequences" },
  { country: "USA", state: "New Mexico", city: "Santa Fe" },
  { country: "USA", state: "New Mexico", city: "Roswell" },
  { country: "USA", state: "New York", city: "New York City" },
  { country: "USA", state: "California", city: "Los Angeles" },
  { country: "Canada", state: "Ontario", city: "Toronto" },
  { country: "Japan", state: "Kanto", city: "Tokyo" }
];

let hometown = LOCATIONS[0];
let degree = "None";
let hasGF = false, gfName = "";

// Generate Randomized Nuclear + Extended Family
const boyNames = ["Marcus", "Tyler", "Jalen", "Caleb", "Evan", "Malik"];
const girlNames = ["Aria", "Chloe", "Jade", "Nia", "Sienna", "Tessa"];
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

let family = [
  { role: "Mother", name: pick(girlNames) + " " + me.name.split(" ")[1], rel: 85 },
  { role: "Father", name: pick(boyNames) + " " + me.name.split(" ")[1], rel: 80 }
];

// Randomized Brother or Sister (or Twins!)
let sibRoll = Math.random();
if (sibRoll < 0.4) family.push({ role: "Brother", name: pick(boyNames), rel: 75 });
else if (sibRoll < 0.8) family.push({ role: "Sister", name: pick(girlNames), rel: 75 });
else {
  family.push({ role: "Brother", name: pick(boyNames), rel: 75 });
  family.push({ role: "Sister", name: pick(girlNames), rel: 75 });
}

// Extended Family
family.push(
  { role: "Grandma (Extended)", name: pick(girlNames), rel: 90 },
  { role: "Uncle (Extended)", name: pick(boyNames), rel: 70 },
  { role: "Cousin (Extended)", name: pick(boyNames), rel: 75 }
);

// Hook UI to show Hometown & Education
const _origUpdateUI = updateUI;
updateUI = function() {
  _origUpdateUI();
  document.getElementById("char-info").innerText += ` • 📍 ${hometown.city}, ${hometown.state} (${hometown.country}) • 🎓 ${degree}`;
};

// Add Extra Action Buttons (Location, Family/GF, Education, Basketball)
const actBar = document.getElementById("actions");
actBar.innerHTML += `
  <button style="background:#1d3557;" onclick="chooseLocation()">🌍 Set City/State</button>
  <button style="background:#5a189a;" onclick="familyMenu()">👨‍👩‍👧‍👦 Family & GF</button>
  <button style="background:#0077b6;" onclick="eduMenu()">🎓 Education</button>
  <button style="background:#d97706;" onclick="sportsMenu()">🏀 Basketball / Sports</button>
`;

function chooseLocation() {
  let card = document.getElementById("event-card");
  card.style.display = "block";
  card.innerHTML = `<p><strong>Choose Your Country, State & City:</strong></p>` +
    LOCATIONS.map((loc, i) => `<button onclick="setLoc(${i})">${loc.city}, ${loc.state} (${loc.country})</button>`).join("") +
    `<button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
}

function setLoc(i) {
  hometown = LOCATIONS[i];
  document.getElementById("event-card").style.display = "none";
  addLog(`📍 Moved/Set hometown to ${hometown.city}, ${hometown.state}, ${hometown.country}!`);
  updateUI();
}

function familyMenu() {
  let card = document.getElementById("event-card");
  card.style.display = "block";
  let list = family.map((f, i) =>
    `<div style="margin:6px 0;font-size:13px;"><strong>${f.role}:</strong> ${f.name} (Bond: ${f.rel}%)
      <button style="padding:4px 8px;font-size:12px;" onclick="hangOut(${i})">Hang Out</button>
      <button style="padding:4px 8px;font-size:12px;" onclick="askCash(${i})">Ask for $</button>
    </div>`
  ).join("");

  let gfSection = me.age >= 15
    ? (hasGF
        ? `<div style="margin-top:10px;color:#ff8fa3;"><strong>❤️ Girlfriend:</strong> ${gfName} <button style="padding:4px 8px;font-size:12px;" onclick="dateGF()">Go on Date (-$50)</button></div>`
        : `<button style="background:#c9184a;margin-top:8px;" onclick="findGF()">❤️ Find a Girlfriend</button>`)
    : `<div style="color:#888;font-size:12px;margin-top:8px;">Dating unlocks at Age 15+</div>`;

  card.innerHTML = `<p><strong>Nuclear & Extended Family:</strong></p>${list}${gfSection}
    <br><button style="background:#555;margin-top:10px;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
}

function hangOut(i) {
  family[i].rel = Math.min(100, family[i].rel + 10);
  changeStats(0, 8, 0, 0);
  addLog(`You spent quality time with your ${family[i].role} ${family[i].name} (+8% Happy).`);
  familyMenu();
}

function askCash(i) {
  if (family[i].rel >= 75 && Math.random() > 0.3) {
    let gift = 50 + Math.floor(Math.random() * 150);
    changeStats(0, 5, 0, gift);
    addLog(`Your ${family[i].role} ${family[i].name} gave you $${gift}!`);
  } else {
    family[i].rel = Math.max(0, family[i].rel - 5);
    addLog(`${family[i].name} said no to giving you money right now.`);
  }
  familyMenu();
}

function findGF() {
  hasGF = true; gfName = pick(girlNames);
  changeStats(0, 15, 0, 0);
  addLog(`❤️ You started dating ${gfName}!`);
  familyMenu();
}

function dateGF() {
  if (me.money < 50) { addLog("You need $50 for a date!"); return; }
  changeStats(0, 12, 0, -50);
  addLog(`❤️ You took ${gfName} out on a great date in ${hometown.city}!`);
}

function eduMenu() {
  let card = document.getElementById("event-card");
  card.style.display = "block";
  card.innerHTML = `<p><strong>Education & Training Paths:</strong></p>
    <button onclick="enroll('University', 15000, 60, 20)">🏛️ University ($15,000 • 60% Smarts)</button>
    <button onclick="enroll('Community College', 4000, 35, 12)">🏫 Community College ($4,000 • 35% Smarts)</button>
    <button onclick="enroll('GED Program', 200, 20, 8)">📜 GED Certificate ($200)</button>
    <button onclick="enroll('Job Corps', 0, 15, 10)">🛠️ Job Corps (Free Trade Training)</button>
    <button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
}

function enroll(path, cost, reqSmarts, boost) {
  document.getElementById("event-card").style.display = "none";
  if (me.age < 16) { addLog("Wait until Age 16+ to enroll in higher education or Job Corps!"); return; }
  if (me.money < cost) { addLog(`You need $${cost.toLocaleString()} for ${path}!`); return; }
  if (me.smarts < reqSmarts) { addLog(`You need at least ${reqSmarts}% Smarts for ${path}.`); return; }
  degree = path;
  changeStats(0, 10, boost, -cost);
  addLog(`🎓 Completed ${path}! Your Smarts jumped +${boost}% and new careers unlocked!`);
}

function sportsMenu() {
  let card = document.getElementById("event-card");
  card.style.display = "block";
  card.innerHTML = `<p><strong>Basketball & Pro Sports Tryouts (Requires Health):</strong></p>
    <button onclick="trySport('College Basketball Player', 15000, 75)">🏀 College Hoops Scholarship ($15k/yr • 75% Health)</button>
    <button onclick="trySport('Pro Basketball Player', 4500000, 92)">🏆 Pro Basketball League ($4.5M/yr • 92% Health)</button>
    <button onclick="trySport('Pro Football / Track Athlete', 2200000, 88)">🏈 Pro Athlete ($2.2M/yr • 88% Health)</button>
    <button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
}

function trySport(title, pay, reqHealth) {
  document.getElementById("event-card").style.display = "none";
  if (me.age < 18) { addLog("Keep working out! Sports tryouts open at Age 18+."); return; }
  if (me.health >= reqHealth) {
    me.job = title; me.salary = pay;
    changeStats(0, 25, 0, 0);
    addLog(`🏀 DRAFTED! You made the team as a ${title} earning $${pay.toLocaleString()}/yr!`);
    updateUI();
  } else {
    addLog(`❌ Cut at tryouts for ${title} (Need ${reqHealth}% Health; click "Work Out" more!).`);
  }
}

updateUI();
