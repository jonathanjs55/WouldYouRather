const API_BASE = "http://localhost:8000/api";

function formatDate(d) {
  return d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "short", day: "numeric" });
}

function getDayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

async function fetchTodayQuestion() {
  try {
    const res = await fetch(`${API_BASE}/today`, { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error("no backend yet");
    const data = await res.json();
    return {
      id: data.id ?? getDayKey(),
      question: data.question,
      optionA: data.optionA,
      optionB: data.optionB,
    };
  } catch {
    return stubTodayQuestion();
  }
}

function stubTodayQuestion() {
  const seed = getDayKey();
  const samples = [
    [
      "Would you rather…",
      "Have your phone autocorrect every word to 'pickle' or have your shoes squeak dramatically with each step?",
      "Only be able to whisper 'okay' as a response or laugh uncontrollably every time someone says 'serious'?",
    ],
    [
      "Would you rather…",
      "Grow a new eyebrow every Monday or sneeze glitter every time you open a door?",
      "Communicate only in interpretive dance at meetings or wear a tiny top hat that you cannot explain?",
    ],
    [
      "Would you rather…",
      "Have to politely applaud every time a microwave beeps or permanently confuse left and right when giving directions?",
      "Smell faintly of fresh onions (pleasant?) or have socks that are always just slightly damp?",
    ],
    [
      "Would you rather…",
      "Be followed by a dramatic movie trailer voice narrating your day or hear elevator music whenever you make eye contact?",
      "Only walk in slow-motion like an action hero or speak exclusively in pirate rhymes before noon?",
    ],
  ];
  const idx = Math.abs(hashCode(seed)) % samples.length;
  const [question, a, b] = samples[idx];
  return { id: seed, question, optionA: a, optionB: b };
}

function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h << 5) - h + str.charCodeAt(i) | 0;
  return h;
}

function loadLocalState(qid) {
  const raw = localStorage.getItem(`vote:${qid}`);
  return raw ? JSON.parse(raw) : { votesA: 0, votesB: 0, voted: null };
}

function saveLocalState(qid, state) {
  localStorage.setItem(`vote:${qid}`, JSON.stringify(state));
}

async function sendVote(questionId, option) {
  try {
    const res = await fetch(`${API_BASE}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ questionId, option }),
    });
    if (!res.ok) throw new Error("backend not available");
    return await res.json();
  } catch {
    return null;
  }
}

function renderQuestion({ question, optionA, optionB }) {
  document.getElementById("question-text").textContent = question;
  const btnA = document.getElementById("optionA");
  const btnB = document.getElementById("optionB");
  btnA.textContent = optionA;
  btnB.textContent = optionB;
  btnA.disabled = false;
  btnB.disabled = false;
}

function renderResults({ optionA, optionB }, state) {
  const total = state.votesA + state.votesB;
  const pctA = total ? Math.round((state.votesA / total) * 100) : 0;
  const pctB = total ? 100 - pctA : 0;
  document.getElementById("labelA").textContent = optionA;
  document.getElementById("labelB").textContent = optionB;
  document.getElementById("barA").style.width = `${pctA}%`;
  document.getElementById("barB").style.width = `${pctB}%`;
  document.getElementById("pctA").textContent = `${pctA}%`;
  document.getElementById("pctB").textContent = `${pctB}%`;
  document.getElementById("totalVotes").textContent = `${total} vote${total === 1 ? "" : "s"}`;
  document.getElementById("results-card").hidden = false;
}

function setNotice(msg) {
  document.getElementById("vote-notice").textContent = msg || "";
}

async function init() {
  const now = new Date();
  document.getElementById("date").textContent = formatDate(now);

  const q = await fetchTodayQuestion();
  renderQuestion(q);

  const state = loadLocalState(q.id);
  if (state.voted) setNotice(`You voted for ${state.voted}.`);
  renderResults(q, state);

  const btnA = document.getElementById("optionA");
  const btnB = document.getElementById("optionB");

  function disableVoting() {
    btnA.disabled = true;
    btnB.disabled = true;
  }

  btnA.addEventListener("click", async () => {
    if (state.voted) return;
    state.votesA += 1;
    state.voted = q.optionA;
    saveLocalState(q.id, state);
    renderResults(q, state);
    setNotice(`Thanks for voting: ${q.optionA}.`);
    disableVoting();
    await sendVote(q.id, "A");
  });

  btnB.addEventListener("click", async () => {
    if (state.voted) return;
    state.votesB += 1;
    state.voted = q.optionB;
    saveLocalState(q.id, state);
    renderResults(q, state);
    setNotice(`Thanks for voting: ${q.optionB}.`);
    disableVoting();
    await sendVote(q.id, "B");
  });
}

document.addEventListener("DOMContentLoaded", init);
