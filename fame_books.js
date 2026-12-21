// --- LIFESIM ADD-ON: MOVIE/TV STAR, BOOK PUBLISHING & EXPANDED EVENTS ---
let fame = 0;
let portfolio = []; // Stores { type, title, sales, yearlyRoyalty }

const TITLE_WORDS_A = ["Midnight", "Shadows", "Crimson", "Broken", "Last", "Silent", "Desert", "Golden", "Secret", "Beyond"];
const TITLE_WORDS_B = ["Sunrise", "Roswell", "Empire", "Consequences", "Protocol", "Echoes", "Horizon", "Dynasty", "Legacy", "Storm"];
const genTitle = () => pick(TITLE_WORDS_A) + " " + pick(TITLE_WORDS_B);

// Add Hollywood & Books Button to Action Bar
document.getElementById("actions").innerHTML += `
  <button style="background:#f77f00;color:#000;" onclick="fameMenu()">🎬 Hollywood & Books</button>
`;

// Show Fame % in Header Info
const _origUpdateFame = updateUI;
updateUI = function() {
  _origUpdateFame();
  if (fame > 0) document.getElementById("char-info").innerText += ` • ⭐ Fame: ${fame}%`;
};

function fameMenu() {
  if (!me.alive) return;
  let card = document.getElementById("event-card");
  card.style.display = "block";

  let list = portfolio.length
    ? `<div style="max-height:110px;overflow-y:auto;background:#12161f;padding:8px;border-radius:6px;margin:8px 0;font-size:12px;">` +
      portfolio.map(p => `<div><strong>[${p.type}] "${p.title}"</strong> — ${p.sales} • +$${p.yearlyRoyalty.toLocaleString()}/yr</div>`).join("") +
      `</div>`
    : `<div style="color:#888;font-size:12px;margin:6px 0;">No movies, TV shows, or books released yet.</div>`;

  card.innerHTML = `<p><strong>🎬 Movie/TV Studio & Book Publishing (Fame: ${fame}%):</strong></p>${list}
    <button onclick="audition('TV Series', 850000, 45)">📺 Star in TV Show (45% Happy)</button>
    <button onclick="audition('Blockbuster Movie', 4200000, 70)">🎥 Star in Blockbuster Movie (70% Smarts/Happy)</button>
    <button style="background:#3a86ff;" onclick="openBookWriter()">📖 Write & Publish a Book</button>
    <button style="background:#555;" onclick="document.getElementById('event-card').style.display='none'">Close</button>`;
}

function audition(medium, basePay, reqStat) {
  document.getElementById("event-card").style.display = "none";
  if (me.age < 16) { addLog("Wait until Age 16+ to audition for major TV and movie roles!"); return; }
  if (me.happy < reqStat && me.smarts < reqStat) {
    addLog(`❌ Passed over at the ${medium} audition (Need ${reqStat}% Happy or Smarts).`);
    return;
  }
  let title = genTitle();
  let hitRoll = 0.6 + Math.random() * 1.4;
  let pay = Math.round(basePay * hitRoll);
  let royalty = Math.round(pay * 0.12);
  let salesText = medium === "TV Series"
    ? `${(2 + Math.random() * 14).toFixed(1)}M Viewers`
    : `$${Math.round(35 + Math.random() * 280)}M Box Office`;

  me.job = medium === "TV Series" ? "Television Star" : "Movie Star";
  me.salary = pay;
  fame = Math.min(100, fame + 22);
  portfolio.push({ type: medium, title, sales: salesText, yearlyRoyalty: royalty });
  changeStats(0, 18, 2, pay);
  addLog(`🎬 CASTING HIT! You starred in the ${medium} "${title}" (${salesText})! Earned $${pay.toLocaleString()} + $${royalty.toLocaleString()}/yr royalties!`);
  updateUI();
}

function openBookWriter() {
  let card = document.getElementById("event-card");
  card.style.display = "block";
  card.innerHTML = `<p><strong>📖 Publish a New Book:</strong></p>
    <input id="book-title-input" placeholder="Book Title (leave blank for random)" style="padding:7px;width:90%;margin-bottom:8px;border-radius:4px;border:1px solid #444;background:#12161f;color:#fff;">
    <br>
    <button onclick="publishBook('Horror Thriller')">🔪 Horror Thriller</button>
    <button onclick="publishBook('Sci-Fi Novel')">🛸 Sci-Fi Novel</button>
    <button onclick="publishBook('Autobiography')">🌟 Celebrity Memoir</button>
    <button style="background:#555;" onclick="fameMenu()">Back</button>`;
}

function publishBook(genre) {
  if (me.age < 14) { addLog("Wait until Age 14+ to publish a book!"); return; }
  let custom = document.getElementById("book-title-input").value.trim();
  let title = custom || genTitle();
  let copies = Math.round((5000 + me.smarts * 800 + fame * 2500) * (0.5 + Math.random() * 1.5));
  let advance = Math.round(copies * 1.5);
  let royalty = Math.round(copies * 0.35);

  fame = Math.min(100, fame + 10);
  portfolio.push({ type: `${genre} Book`, title, sales: `${copies.toLocaleString()} copies sold`, yearlyRoyalty: royalty });
  document.getElementById("event-card").style.display = "none";
  changeStats(0, 14, 4, advance);
  addLog(`📚 BESTSELLER! Published ${genre} "${title}" — ${copies.toLocaleString()} copies sold! Earned $${advance.toLocaleString()} + $${royalty.toLocaleString()}/yr royalties!`);
  updateUI();
}

// Huge Pool of Varied Random Events Across All Ages!
const EXTRA_EVENTS = [
  { min: 5, max: 12, q: "Your class is holding a talent show!", a: "Perform a comedy skit", b: "Recite science facts",
    fnA: () => { changeStats(0, 15, 0, 0); addLog("The whole school laughed at your comedy skit!"); },
    fnB: () => { changeStats(0, 5, 12, 0); addLog("Teachers were amazed by your science trivia!"); } },
  { min: 13, max: 18, q: "A short video you posted online suddenly hits 2 million views!", a: "Monetize & post daily", b: "Keep your account private",
    fnA: () => { fame = Math.min(100, fame + 12); changeStats(0, 15, -3, 1800); addLog("You went viral online and earned $1,800 from creator payouts!"); },
    fnB: () => { changeStats(0, 5, 5, 0); addLog("You stayed low-key and focused on school."); } },
  { min: 18, max: 50, q: "A stranger offers to sell you a rare vintage comic box for $300.", a: "Buy the mystery box (-$300)", b: "Walk away",
    fnA: () => {
      if (me.money < 300) { addLog("You didn't have $300 on hand."); return; }
      if (Math.random() > 0.4) { changeStats(0, 20, 0, 3200); addLog("Inside was a mint #1 issue worth $3,500! (+$3,200 profit)"); }
      else { changeStats(0, -10, 0, -300); addLog("The comics were water-damaged fakes—you lost $300."); }
    },
    fnB: () => { addLog("You kept your $300 safely in your wallet."); } },
  { min: 21, max: 75, q: "Paparazzi ambush you outside a restaurant asking about your personal life!", a: "Smile & give a witty quote", b: "Push their camera away",
    fnA: () => { fame = Math.min(100, fame + 8); changeStats(0, 10, 0, 0); addLog("Fans loved your cool reaction in the headlines!"); },
    fnB: () => { changeStats(0, -15, 0, -1000); addLog("You got sued for damaging a camera lens (-$1,000)."); } },
  { min: 25, max: 80, q: "A streaming network wants licensing rights to adapt your life story!", a: "Sign the deal (+$25,000)", b: "Demand creative control first",
    fnA: () => { fame = Math.min(100, fame + 15); changeStats(0, 15, 0, 25000); addLog("You sold your life rights for $25,000!"); },
    fnB: () => { fame = Math.min(100, fame + 20); changeStats(0, 20, 5, 60000); addLog("They agreed to your terms and paid $60,000!"); } },
  { min: 30, max: 90, q: "You find an old scratch-off lottery ticket in a winter coat pocket!", a: "Scratch it right now", b: "Give it to a family member",
    fnA: () => {
      let win = Math.random() > 0.5 ? 5000 : 50;
      changeStats(0, 15, 0, win); addLog(`🎟️ You scratched the ticket and won $${win.toLocaleString()}!`);
    },
    fnB: () => { changeStats(0, 20, 0, 0); addLog("Your family member won $500 and thanked you endlessly!"); } }
];

// Pay annual book/TV/movie royalties + trigger extra varied events on Age Up!
const _origAgeUpFame = ageUp;
ageUp = function() {
  if (!me.alive) return;
  let totalRoyalties = portfolio.reduce((sum, item) => sum + item.yearlyRoyalty, 0);
  if (totalRoyalties > 0) {
    me.money += totalRoyalties;
    addLog(`royalties: Earned +$${totalRoyalties.toLocaleString()} from your ${portfolio.length} released project(s)!`);
  }

  _origAgeUpFame();

  if (me.alive && document.getElementById("event-card").style.display === "none") {
    let pool = EXTRA_EVENTS.filter(e => me.age >= e.min && me.age <= e.max);
    if (pool.length && Math.random() < 0.6) {
      let ev = pool[Math.floor(Math.random() * pool.length)];
      let card = document.getElementById("event-card");
      card.style.display = "block";
      card.innerHTML = `<p><strong>Life Event:</strong> ${ev.q}</p>
        <button onclick="pickExtraEv(0)">${ev.a}</button>
        <button onclick="pickExtraEv(1)">${ev.b}</button>`;
      window._curExtraEv = ev;
    }
  }
};

function pickExtraEv(idx) {
  document.getElementById("event-card").style.display = "none";
  if (idx === 0) window._curExtraEv.fnA(); else window._curExtraEv.fnB();
}
if (!document.body.innerHTML.includes("crimeMenu()")) {
  let b1 = document.createElement("button"); b1.innerText = "🚔 Crime / Jail"; b1.style.background = "#9b2226"; b1.onclick = () => crimeMenu();
  let b2 = document.createElement("button"); b2.innerText = "🏎️ Luxury & Casino"; b2.style.background = "#b5179e"; b2.onclick = () => luxuryMenu();
  document.getElementById("actions").append(b1, b2);
}
