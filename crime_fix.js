// --- GUARANTEED WORKING CRIME, JAIL, LUXURY & CASINO ---
if (typeof jailYears === "undefined") window.jailYears = 0;
if (typeof assets === "undefined") window.assets = [];

window.crimeMenu = function() {
  if (!me.alive) return;
  let card = document.getElementById("event-card");
  card.style.display = "block";
  if ((typeof jailMonths !== "undefined" && jailMonths > 0) || window.jailYears > 0) {
    let timeLeft = typeof jailMonths !== "undefined" && jailMonths > 0 ? formatSentence(jailMonths) : `${window.jailYears} year(s)`;
    card.innerHTML = `<p><strong>🚔 In Jail (${timeLeft} remaining):</strong></p>
      <button onclick="prisonWork()">🏋️ Lift Weights (+5% Health)</button>
      <button onclick="prisonEscape()">🏃 Attempt Jailbreak (25% Chance)</button>
      <div style="margin-top:8px;"><strong>📜 File an Appeal:</strong><br>
        <button style="background:#264653;" onclick="runAppeal(0, 0.15)">Free Appeal (15%)</button>
        <button style="background:#0077b6;" onclick="runAppeal(2000, 0.45)">Appeal Lawyer ($2,000 • 45%)</button>
        <button style="background:#38b000;color:#000;" onclick="runAppeal(10000, 0.80)">Supreme Appeal ($10,000 • 80%)</button>
      </div>
      <br><button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
    return;
  }
  card.innerHTML = `<p><strong>🚔 Commit a Crime (Age 13+):</strong></p>
    <button onclick="attemptCrime('Stealing', 600, 0.55)">💰 Steal Cash (+$600 • 1–3 yr sentence)</button>
    <button onclick="attemptCrime('Vandalism', 0, 0.65)">🎨 Vandalism (+15% Happy • 3–12 mo sentence)</button>
    <button onclick="attemptCrime('Assault', 0, 0.45)">👊 Assault (1–5 yr sentence)</button>
    <button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
};

window.attemptCrime = function(type, loot, chance) {
  document.getElementById("event-card").style.display = "none";
  if (me.age < 13) { addLog("Wait until Age 13+ to commit crimes!"); return; }
  if (Math.random() < chance) {
    changeStats(0, 15, -2, loot);
    addLog(`😈 You got away with ${type}!${loot ? ` Scored +$${loot}!` : ""}`);
  } else if (typeof doCrime === "function" && typeof formatSentence === "function") {
    doCrime(type, loot, 2, -1); // Triggers your court.js lawyer screen!
  } else {
    window.jailYears = 2; me.job = "Inmate"; me.salary = 0;
    changeStats(-10, -20, 0, 0);
    addLog(`🚨 BUSTED for ${type}! Sentenced to 2 years in jail!`);
    updateUI();
  }
};

window.prisonWork = function() {
  document.getElementById("event-card").style.display = "none";
  changeStats(5, 2, 0, 0); addLog("You lifted weights in the prison yard (+5% Health).");
};

window.prisonEscape = function() {
  document.getElementById("event-card").style.display = "none";
  if (Math.random() < 0.25) {
    window.jailYears = 0; if (typeof jailMonths !== "undefined") jailMonths = 0;
    me.job = "Fugitive"; addLog("🏃‍♂️ You broke out of jail!"); updateUI();
  } else {
    window.jailYears += 2; if (typeof jailMonths !== "undefined") jailMonths += 24;
    changeStats(-15, -15, 0, 0); addLog("🚨 Caught escaping! +2 years added to your sentence!");
  }
};

window.runAppeal = function(cost, chance) {
  if (me.money < cost) { addLog(`You need $${cost.toLocaleString()} for that appeal!`); return; }
  document.getElementById("event-card").style.display = "none";
  changeStats(0, 0, 0, -cost);
  if (Math.random() < chance) {
    window.jailYears = 0; if (typeof jailMonths !== "undefined") jailMonths = 0;
    me.job = "Ex-Convict"; changeStats(0, 25, 0, 0);
    addLog("🎉 APPEAL WON! Your conviction was overturned and you're free!"); updateUI();
  } else {
    addLog("❌ Appeal Denied! You must keep serving your sentence.");
  }
};

window.luxuryMenu = function() {
  if (!me.alive) return;
  let card = document.getElementById("event-card");
  card.style.display = "block";
  let owned = window.assets.length ? `<div style="font-size:12px;color:#ffd166;margin-bottom:6px;">Owned: ${window.assets.join(", ")}</div>` : "";
  card.innerHTML = `<p><strong>🏎️ Luxury Cars, Mansions & Casino:</strong></p>${owned}
    <button onclick="buyItem('Used Coupe', 12000, 8)">🚗 Used Coupe ($12k)</button>
    <button onclick="buyItem('Italian Supercar', 250000, 25)">🏎️ Italian Supercar ($250k)</button>
    <button onclick="buyItem('Suburban House', 350000, 20)">🏡 Suburban House ($350k)</button>
    <button onclick="buyItem('Mega Mansion', 3500000, 40)">🏰 Mega Mansion ($3.5M)</button>
    <button style="background:#e63946;" onclick="betCasino()">🎰 Casino High-Low ($1,000 Bet)</button>
    <button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
};

window.buyItem = function(name, cost, boost) {
  if (me.money < cost) { addLog(`You need $${cost.toLocaleString()} for a ${name}!`); return; }
  window.assets.push(name);
  changeStats(0, boost, 0, -cost);
  addLog(`✨ Purchased a ${name} for $${cost.toLocaleString()} (+${boost}% Happy)!`);
  luxuryMenu();
};

window.betCasino = function() {
  if (me.money < 1000) { addLog("You need $1,000 to gamble at the casino!"); return; }
  if (Math.random() < 0.48) { changeStats(0, 15, 0, 1000); addLog("🎰 JACKPOT! Won +$1,000 at the casino!"); }
  else { changeStats(0, -10, 0, -1000); addLog("💸 Bust! Lost $1,000 at the casino."); }
  luxuryMenu();
};
