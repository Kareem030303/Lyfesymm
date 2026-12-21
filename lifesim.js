const firstNames = ["Jordan", "Alex", "Taylor", "Devon", "Maya", "Liam", "Zoe", "Noah"];
const lastNames = ["Rivera", "Brooks", "Carter", "Hayes", "Vega", "Reed"];
let me = {
  name: firstNames[Math.floor(Math.random() * firstNames.length)] + " " + lastNames[Math.floor(Math.random() * lastNames.length)],
  age: 0, health: 90, happy: 90, smarts: 45 + Math.floor(Math.random() * 35),
  money: 0, job: "Infant", salary: 0, alive: true
};

const events = [
  { min: 6, max: 17, q: "A bully tries to take your lunch money at school!", a: "Stand up & fight back", b: "Report to the principal",
    fnA: () => { changeStats(-10, 15, 0, 0); addLog("You stood your ground against the bully!"); },
    fnB: () => { changeStats(0, 5, 10, 0); addLog("The principal suspended the bully."); } },
  { min: 14, max: 60, q: "You find a designer wallet on the sidewalk with $400 cash inside!", a: "Keep the $400 cash", b: "Return it to the owner",
    fnA: () => { changeStats(0, 10, -5, 400); addLog("You pocketed $400 from the lost wallet!"); },
    fnB: () => { changeStats(0, 20, 5, 100); addLog("The grateful owner gave you a $100 reward!"); } },
  { min: 18, max: 70, q: "A friend invites you to invest in their indie game startup!", a: "Invest $500", b: "Pass safely",
    fnA: () => {
      if (me.money < 500) { addLog("You didn't have $500 to invest."); return; }
      if (Math.random() > 0.45) { changeStats(0, 25, 5, 2500); addLog("The indie game went viral! You earned +$2,500!"); }
      else { changeStats(0, -15, 0, -500); addLog("The startup flopped—you lost your $500."); }
    },
    fnB: () => { addLog("You played it safe and kept your cash."); } },
  { min: 20, max: 85, q: "You wake up with a bad fever before a big day.", a: "Visit the doctor (-$150)", b: "Tough it out at home",
    fnA: () => { changeStats(15, 5, 0, -150); addLog("The doctor fixed you right up."); },
    fnB: () => { changeStats(-20, -10, 0, 0); addLog("You tried to tough it out and felt awful all year."); } }
];

function clamp(n) { return Math.max(0, Math.min(100, n)); }

function changeStats(dh, dhp, ds, dm) {
  me.health = clamp(me.health + dh);
  me.happy = clamp(me.happy + dhp);
  me.smarts = clamp(me.smarts + ds);
  me.money += dm;
  updateUI();
}

function addLog(text) {
  let log = document.getElementById("log");
  log.innerHTML += `<div><strong>Age ${me.age}:</strong> ${text}</div>`;
  log.scrollTop = log.scrollHeight;
}

function updateUI() {
  document.getElementById("char-name").innerText = me.name;
  document.getElementById("char-info").innerText = `Age ${me.age} • ${me.job} ($${me.salary.toLocaleString()}/yr)`;
  document.getElementById("st-health").innerText = `❤️ Health: ${me.health}%`;
  document.getElementById("st-happy").innerText = `😊 Happy: ${me.happy}%`;
  document.getElementById("st-smarts").innerText = `🧠 Smarts: ${me.smarts}%`;
  document.getElementById("st-money").innerText = `💵 Bank: $${me.money.toLocaleString()}`;
}

function ageUp() {
  if (!me.alive) return;
  me.age++;
  if (me.salary > 0) me.money += me.salary;
  if (me.age > 65) me.health = clamp(me.health - (3 + Math.floor(Math.random() * 5)));

  if (me.age === 5) { me.job = "Elementary Student"; addLog("You started elementary school!"); }
  else if (me.age === 14) { me.job = "High School Student"; addLog("You entered high school."); }
  else if (me.age === 18) { me.job = "High School Graduate"; addLog("You graduated high school! Time to find a job or study hard."); }
  else if (me.salary > 0) { addLog(`You worked as a ${me.job} and earned $${me.salary.toLocaleString()}.`); }
  else { addLog("Another year passed in your life."); }

  // Random pop-up event
  let pool = events.filter(e => me.age >= e.min && me.age <= e.max);
  if (pool.length && Math.random() < 0.55) {
    let ev = pool[Math.floor(Math.random() * pool.length)];
    let card = document.getElementById("event-card");
    card.style.display = "block";
    card.innerHTML = `<p><strong>Life Event:</strong> ${ev.q}</p>
      <button onclick="pickEvent(0)">${ev.a}</button>
      <button onclick="pickEvent(1)">${ev.b}</button>`;
    window._curEv = ev;
  }

  if (me.health <= 0 || me.age >= 100) {
    me.alive = false;
    addLog(`💀 ${me.name} passed away at age ${me.age} with $${me.money.toLocaleString()} in the bank.`);
    document.getElementById("age-btn").disabled = true;
  }
  updateUI();
}

function pickEvent(idx) {
  document.getElementById("event-card").style.display = "none";
  if (idx === 0) window._curEv.fnA(); else window._curEv.fnB();
}

function study() {
  if (!me.alive) return;
  changeStats(0, -3, 6, 0);
  addLog("You spent time reading and studying (+6% Smarts).");
}

function workout() {
  if (!me.alive) return;
  changeStats(6, 4, 0, 0);
  addLog("You hit the gym and stayed active (+6% Health).");
}

function jobMenu() {
  if (!me.alive) return;
  if (me.age < 16) { addLog("You're too young to get a full-time job yet (wait until Age 16+)."); return; }
  let jobs = [
    { title: "Fast Food Worker", pay: 22000, req: 0 },
    { title: "Retail Manager", pay: 45000, req: 40 },
    { title: "Junior Game Developer", pay: 75000, req: 65 },
    { title: "Lead AI Engineer", pay: 140000, req: 85 }
  ];
  let card = document.getElementById("event-card");
  card.style.display = "block";
  card.innerHTML = `<p><strong>Job Listings (Requires Smarts):</strong></p>` + jobs.map((j, i) =>
    `<button onclick="applyJob('${j.title}', ${j.pay}, ${j.req})">${j.title} ($${j.pay.toLocaleString()}/yr • ${j.req}% Smarts)</button>`
  ).join("") + `<button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
}

function applyJob(title, pay, req) {
  document.getElementById("event-card").style.display = "none";
  if (me.smarts >= req) {
    me.job = title; me.salary = pay;
    addLog(`🎉 Hired! You are now a ${title} making $${pay.toLocaleString()}/yr!`);
    updateUI();
  } else {
    addLog(`❌ Rejected for ${title} (Requires ${req}% Smarts; you have ${me.smarts}%).`);
  }
}

updateUI();
addLog(`${me.name} was born! Click "+ Age Up" to live your life.`);
