// --- LIFESIM COURTROOM, LAWYERS, MONTH/YEAR SENTENCES & APPEALS ---
let jailMonths = 0;

function formatSentence(m) {
  if (m >= 12) {
    let yrs = Math.floor(m / 12), rem = m % 12;
    return rem > 0 ? `${yrs} yr(s), ${rem} mo(s)` : `${yrs} year(s)`;
  }
  return `${m} month(s)`;
}

// Upgrade doCrime to open the Courtroom Lawyer Picker when caught!
doCrime = function(type, loot, _oldSentence, successChance) {
  document.getElementById("event-card").style.display = "none";
  if (me.age < 13) { addLog("You're too young to commit serious crimes!"); return; }
  if (Math.random() < successChance) {
    changeStats(0, 15, -2, loot);
    addLog(`😈 You got away with ${type}!${loot ? ` Scored +$${loot}!` : ""}`);
    return;
  }

  // Busted! Calculate sentence ranges in months:
  // Stealing: 12-36 mos (1-3 yrs) | Vandalism: 3-12 mos | Assault: 12-60 mos (1-5 yrs)
  let ranges = {
    Stealing: { min: 12, mid: 24, max: 36 },
    Vandalism: { min: 3, mid: 6, max: 12 },
    Assault: { min: 12, mid: 36, max: 60 }
  };
  let r = ranges[type] || { min: 12, mid: 24, max: 36 };

  let card = document.getElementById("event-card");
  card.style.display = "block";
  card.innerHTML = `<p><strong>🚨 ARRESTED FOR ${type.toUpperCase()}!</strong><br>Choose your defense lawyer (Better lawyers reduce your sentence):</p>
    <button onclick="sentenced('${type}', ${r.max}, 0)">⚖️ Public Defender (Free • ${formatSentence(r.max)})</button>
    <button onclick="sentenced('${type}', ${r.mid}, 1500)">💼 Standard Lawyer ($1,500 • ${formatSentence(r.mid)})</button>
    <button style="background:#ffb703;color:#000;" onclick="sentenced('${type}', ${r.min}, 7500)">🏛️ Elite Attorney ($7,500 • ${formatSentence(r.min)})</button>`;
};

function sentenced(type, months, fee) {
  if (me.money < fee) { addLog(`You couldn't afford the $${fee.toLocaleString()} lawyer—assigned a Public Defender!`); return; }
  document.getElementById("event-card").style.display = "none";
  jailMonths = months;
  jailYears = Math.ceil(months / 12);
  me.job = "Inmate"; me.salary = 0;
  changeStats(-8, -20, 0, -fee);
  addLog(`⚖️ Sentenced to ${formatSentence(months)} in jail for ${type}!`);
  updateUI();
}

// Upgrade Crime / Jail Menu with Appeals!
const _origCrimeMenu = crimeMenu;
crimeMenu = function() {
  if (!me.alive) return;
  if (jailMonths > 0) {
    let card = document.getElementById("event-card");
    card.style.display = "block";
    card.innerHTML = `<p><strong>🚔 In Jail (${formatSentence(jailMonths)} remaining):</strong></p>
      <button onclick="prisonAction('workout')">🏋️ Lift Weights (+5% Health)</button>
      <button onclick="prisonAction('escape')">🏃 Attempt Jailbreak (25% Chance)</button>
      <div style="margin-top:10px;border-top:1px solid #333;padding-top:8px;"><strong>📜 File an Appeal (Higher budget = higher freedom odds):</strong><br>
        <button style="background:#264653;" onclick="fileAppeal(0, 0.15)">Free Appeal (15% Chance)</button>
        <button style="background:#0077b6;" onclick="fileAppeal(2000, 0.45)">Hire Appeal Lawyer ($2,000 • 45% Chance)</button>
        <button style="background:#38b000;color:#000;" onclick="fileAppeal(10000, 0.80)">Top Supreme Appeal Team ($10,000 • 80% Chance)</button>
      </div>
      <br><button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
    return;
  }
  _origCrimeMenu();
};

function fileAppeal(cost, chance) {
  if (me.money < cost) { addLog(`You need $${cost.toLocaleString()} for that appeal lawyer!`); return; }
  document.getElementById("event-card").style.display = "none";
  changeStats(0, 0, 0, -cost);
  if (Math.random() < chance) {
    jailMonths = 0; jailYears = 0; me.job = "Ex-Convict";
    changeStats(0, 25, 0, 0);
    addLog(`🎉 APPEAL WON! Your conviction was overturned and you walked out of jail free!`);
    updateUI();
  } else {
    addLog(`❌ Appeal Denied! The judge rejected your request—you still have ${formatSentence(jailMonths)} left.`);
  }
}

// Serve 12 months per Age Up click!
const _origAgeUpCourt = ageUp;
ageUp = function() {
  if (!me.alive) return;
  if (jailMonths > 0) {
    jailMonths = Math.max(0, jailMonths - 12);
    jailYears = Math.ceil(jailMonths / 12);
    me.age++;
    if (jailMonths > 0) addLog(`⛓️ Served a year in jail (${formatSentence(jailMonths)} remaining).`);
    else { me.job = "Ex-Convict"; addLog(`🔓 You finished your sentence and walked out of jail!`); }
    updateUI();
    return;
  }
  _origAgeUpCourt();
};
