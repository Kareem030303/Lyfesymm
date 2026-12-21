// --- LIFESIM ADD-ON: PRO BOXING CAREER, W-L-D RECORD & CHAMPIONSHIP BELTS ---
let boxRecord = { w: 0, l: 0, d: 0 };
let currentBelt = "None";

// Add Boxing Button to Action Bar
let boxBtn = document.createElement("button");
boxBtn.innerText = "🥊 Pro Boxing";
boxBtn.style.background = "#d00000";
boxBtn.onclick = () => boxingMenu();
document.getElementById("actions").appendChild(boxBtn);

function getFightTier() {
  if (boxRecord.w >= 17) return { tier: "World Title Fight", belt: "Undisputed World Champion", purse: 3500000, diff: 0.56 };
  if (boxRecord.w >= 11) return { tier: "Interim Title Fight", belt: "Interim World Champion", purse: 450000, diff: 0.63 };
  if (boxRecord.w >= 5) return { tier: "Regular Title Fight", belt: "Regular Champion", purse: 75000, diff: 0.70 };
  return { tier: "Contender Bout", belt: null, purse: 5000, diff: 0.78 };
}

window.boxingMenu = function() {
  if (!me.alive) return;
  if (typeof jailMonths !== "undefined" && jailMonths > 0) { addLog("You can't book pro boxing matches while in jail!"); return; }
  let card = document.getElementById("event-card");
  card.style.display = "block";
  let f = getFightTier();
  let recText = `${boxRecord.w}W - ${boxRecord.l}L - ${boxRecord.d}D`;

  card.innerHTML = `<p><strong>🥊 Pro Boxing Ring (Age 18+ • Health: ${me.health}%)</strong><br>
    <strong>Official Record:</strong> ${recText} • <strong>Title Belt:</strong> ${currentBelt}<br>
    <strong>Next Match:</strong> <span style="color:#ffb703;">${f.tier}</span> ($${f.purse.toLocaleString()} Win Purse)</p>
    <button style="background:#d00000;" onclick="fightMatch('power')">💥 Aggressive KO Style (High Risk/Reward)</button>
    <button style="background:#1d3557;" onclick="fightMatch('tech')">🧠 Technical Counter-Puncher (Uses Smarts)</button>
    <button style="background:#2a9d8f;" onclick="fightMatch('safe')">🛡️ Jab & Defense (Low Damage • Higher Draw Odds)</button>
    <button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
};

window.fightMatch = function(style) {
  if (me.age < 18) { addLog("You must be Age 18+ to fight in sanctioned pro boxing matches!"); return; }
  if (me.health < 25) { addLog("Your Health is too low to get cleared by the boxing commission—work out first!"); return; }

  let f = getFightTier();
  let skillBonus = (me.health / 300) + (style === "tech" ? me.smarts / 350 : 0);
  let winOdds = Math.min(0.88, f.diff + skillBonus - (style === "safe" ? 0.12 : 0));
  let drawOdds = style === "safe" ? 0.18 : 0.07;
  let roll = Math.random();

  me.job = currentBelt !== "None" ? `Boxer (${currentBelt})` : "Pro Boxer";

  if (roll < winOdds) {
    boxRecord.w++;
    let newBeltMsg = "";
    if (f.belt && currentBelt !== f.belt) {
      currentBelt = f.belt;
      newBeltMsg = ` 🏆 NEW BELT WON: ${currentBelt}!`;
    }
    if (typeof fame !== "undefined") fame = Math.min(100, fame + (boxRecord.w >= 17 ? 20 : 8));
    changeStats(-8, 18, 0, f.purse);
    addLog(`🥊 WIN (${boxRecord.w}-${boxRecord.l}-${boxRecord.d})! Won the ${f.tier} and earned +$${f.purse.toLocaleString()}!${newBeltMsg}`);
  } else if (roll < winOdds + drawOdds) {
    boxRecord.d++;
    let split = Math.round(f.purse * 0.35);
    changeStats(-6, 4, 0, split);
    addLog(`🤝 DRAW (${boxRecord.w}-${boxRecord.l}-${boxRecord.d})! Split decision in the ${f.tier} (+$${split.toLocaleString()}).`);
  } else {
    boxRecord.l++;
    let dmg = style === "power" ? -24 : -14;
    changeStats(dmg, -15, 0, Math.round(f.purse * 0.15));
    addLog(`💥 LOSS (${boxRecord.w}-${boxRecord.l}-${boxRecord.d})! Tough defeat in the ${f.tier} (${dmg}% Health).`);
    if (me.health <= 0 && typeof causeOfDeath !== "undefined") {
      causeOfDeath = "Fatal Ring Injury in Pro Boxing";
      me.alive = false;
      addLog(`💀 ${me.name} collapsed in the ring at age ${me.age}...`);
      document.getElementById("age-btn").disabled = true;
    }
  }
  updateUI();
  if (me.alive) boxingMenu();
};
