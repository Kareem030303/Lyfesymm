// --- LIFESIM ROMANCE EXPANSION: ENGAGEMENT, MARRIAGE, KIDS & LEGACY ---
let relStatus = "Single"; // Single -> Girlfriend -> Engaged -> Married
let kids = [];

// Sync status when finding a GF
const _origFindGF = findGF;
findGF = function() {
  _origFindGF();
  relStatus = "Girlfriend";
  familyMenu();
};

// Upgrade Family & GF Menu with Engagement, Marriage & Kids
const _origFamilyMenu = familyMenu;
familyMenu = function() {
  let card = document.getElementById("event-card");
  card.style.display = "block";

  let famList = family.map((f, i) =>
    `<div style="margin:5px 0;font-size:13px;"><strong>${f.role}:</strong> ${f.name} (Bond: ${f.rel}%)
      <button style="padding:3px 8px;font-size:12px;" onclick="hangOut(${i})">Hang Out</button>
      <button style="padding:3px 8px;font-size:12px;" onclick="askCash(${i})">Ask for $</button>
    </div>`
  ).join("");

  let kidList = kids.length
    ? `<div style="margin-top:8px;"><strong>👶 Your Children:</strong> ` +
      kids.map(k => `${k.name} (${k.role}, Age ${k.age})`).join(" • ") + `</div>`
    : "";

  let loveHTML = "";
  if (me.age < 15) {
    loveHTML = `<div style="color:#888;font-size:12px;margin-top:8px;">Dating unlocks at Age 15+</div>`;
  } else if (!hasGF) {
    loveHTML = `<button style="background:#c9184a;margin-top:8px;" onclick="findGF()">❤️ Find a Girlfriend</button>`;
  } else {
    loveHTML = `<div style="margin-top:10px;padding:10px;background:#12161f;border-radius:6px;border:1px solid #c9184a;">
      <div style="color:#ff8fa3;font-weight:bold;">❤️ ${relStatus}: ${gfName}</div>
      <button style="padding:5px 10px;font-size:12px;" onclick="dateGF()">Date (-$50)</button>`;

    if (relStatus === "Girlfriend" && me.age >= 18) {
      loveHTML += ` <button style="background:#e0aaff;color:#000;padding:5px 10px;font-size:12px;" onclick="propose()">💍 Propose ($1,500)</button>`;
    } else if (relStatus === "Engaged") {
      loveHTML += ` <button style="background:#ffb703;color:#000;padding:5px 10px;font-size:12px;" onclick="getMarried()">💒 Get Married ($5,000)</button>`;
    } else if (relStatus === "Married") {
      loveHTML += ` <button style="background:#38b000;color:#000;padding:5px 10px;font-size:12px;" onclick="haveKid()">👶 Have a Baby</button>`;
    }
    loveHTML += `</div>`;
  }

  card.innerHTML = `<p><strong>Family, Love & Children:</strong></p>${famList}${kidList}${loveHTML}
    <br><button style="background:#555;margin-top:8px;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
};

function propose() {
  if (me.money < 1500) { addLog("You need $1,500 for an engagement ring!"); return; }
  relStatus = "Engaged";
  changeStats(0, 20, 0, -1500);
  addLog(`💍 You proposed to ${gfName} with a $1,500 ring—she said YES! You are now engaged!`);
  familyMenu();
}

function getMarried() {
  if (me.money < 5000) { addLog("You need $5,000 to pay for the wedding!"); return; }
  relStatus = "Married";
  changeStats(0, 25, 0, -5000);
  addLog(`💒 You and ${gfName} got married in ${hometown.city}!`);
  familyMenu();
}

function haveKid() {
  if (me.age > 55) { addLog("You're a bit too old to have another baby!"); return; }
  let isBoy = Math.random() > 0.5;
  let childName = (isBoy ? pick(boyNames) : pick(girlNames)) + " " + me.name.split(" ")[1];
  let role = isBoy ? "Son" : "Daughter";
  kids.push({ name: childName, role: role, age: 0 });
  family.push({ role: role, name: childName, rel: 95 });
  changeStats(0, 20, 0, -500);
  addLog(`👶 Congratulations! You and ${gfName} welcomed a baby ${role.toLowerCase()} named ${childName}!`);
  familyMenu();
}

// Age up kids every year + Legacy continuation if you have children!
const _origAgeUpRomance = ageUp;
ageUp = function() {
  kids.forEach(k => k.age++);
  _origAgeUpRomance();
  if (!me.alive && kids.length > 0) {
    let heir = kids[0];
    let card = document.getElementById("event-card");
    card.style.display = "block";
    card.innerHTML = `<p><strong>Legacy Continuation:</strong> Continue playing as your ${heir.role.toLowerCase()} <strong>${heir.name}</strong> (Age ${heir.age}) and inherit $${me.money.toLocaleString()}?</p>
      <button style="background:#38b000;color:#000;" onclick="playAsChild()">Continue as ${heir.name}</button>`;
  }
};

function playAsChild() {
  let heir = kids[0];
  let inheritedCash = me.money;
  me = { name: heir.name, age: heir.age, health: 90, happy: 80, smarts: 60, money: inheritedCash, job: heir.age >= 18 ? "Unemployed" : "Student", salary: 0, alive: true };
  relStatus = "Single"; hasGF = false; gfName = ""; kids = []; degree = "None";
  document.getElementById("event-card").style.display = "none";
  document.getElementById("age-btn").disabled = false;
  addLog(`🌟 You took over as ${me.name} (Age ${me.age}) with $${inheritedCash.toLocaleString()} inherited!`);
  updateUI();
}
