// =====================================================
// Daily Inspiration: Quote and Profile Cards
// Concepts used: callbacks, promises, async/await,
// Promise.all / allSettled / race, fetch, error
// handling, debugging logs, DOM, Clipboard and
// localStorage APIs.
// =====================================================

const BASE_URL = "https://api.freeapi.app/api/v1/public";
const QUOTE_URL = `${BASE_URL}/quotes/quote/random`;
const USER_URL = `${BASE_URL}/randomusers/user/random`;
const TIMEOUT_MS = 8000;

// ---------- DOM references (DOM API) ----------
const $ = (selector) => document.querySelector(selector);
const quoteBody = $("#quote-body");
const userBody = $("#user-body");

const logList = $("#log");
const favList = $("#fav-list");
const favCount = $("#fav-count");
const copyBtn = $("#btn-copy");
const saveBtn = $("#btn-save");

let currentQuote = null; // remembers the quote on screen

// ---------- Debug log (Section 8) ----------
function log(message, type = "") {
  const li = document.createElement("li");
  const time = new Date().toLocaleTimeString();
  li.textContent = `[${time}] ${message}`;
  if (type) li.className = type;
  logList.prepend(li);
  console.log(message); // also visible in DevTools
}

// ---------- Promise helpers (Sections 3 and 5) ----------
function timeout(ms) {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Timed out after ${ms / 1000}s`)), ms)
  );
}

// ---------- Reusable fetch helper (Section 6) ----------
async function getJSON(url) {
  const start = performance.now();
  log(`GET ${url.replace(BASE_URL, "")} ...`);

  // Promise.race: whichever finishes first wins (fetch or timeout)
  const response = await Promise.race([fetch(url), timeout(TIMEOUT_MS)]);

  // fetch does NOT reject on 404/500, so check ok ourselves
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  const json = await response.json();
  const ms = Math.round(performance.now() - start);
  log(`OK ${response.status} in ${ms} ms`, "ok");

  // FreeAPI wraps the useful part in "data"
  if (!json.data) throw new Error("Unexpected response shape");
  return json.data;
}

// ---------- UI state helpers ----------
function showLoading(container) {
  container.innerHTML = '<div class="spinner" aria-label="Loading"></div>';
}

function showError(container, message) {
  container.innerHTML = "";
  const p = document.createElement("p");
  p.className = "error";
  p.textContent = `Could not load: ${message}. Check your connection and try again.`;
  container.append(p);
}

function setButtonsDisabled(disabled) {
  document.querySelectorAll(".controls button").forEach((btn) => {
    btn.disabled = disabled;
  });
}

// ---------- Render functions (textContent keeps API text safe) ----------
function renderQuote(quote) {
      currentQuote = { content: quote.content, author: quote.author || "Unknown" };

  quoteBody.innerHTML = "";
  const text = document.createElement("p");
  text.className = "quote-text";
  text.textContent = `“${currentQuote.content}”`;

  const author = document.createElement("p");
  author.className = "quote-author";
  author.textContent = `— ${currentQuote.author}`;

  quoteBody.append(text, author);
  copyBtn.disabled = false;
  saveBtn.disabled = false;
}

function renderUser(user) {
      const name = user.name || {};
  const fullName = [name.title, name.first, name.last].filter(Boolean).join(" ") || "Unknown";
  const location = user.location || {};
  const place = [location.city, location.country].filter(Boolean).join(", ");

  userBody.innerHTML = "";
  const wrapper = document.createElement("div");
  wrapper.className = "profile";

  const img = document.createElement("img");
  img.src = user.picture?.large || user.picture?.medium || "";
  img.alt = `Photo of ${fullName}`;

  const info = document.createElement("div");
  const h3 = document.createElement("h3");
  h3.textContent = fullName;
  const details = document.createElement("dl");
  const rows = [
    ["Username", user.login?.username],
    ["Email", user.email],
    ["Phone", user.phone],
    ["Age", user.dob?.age],
    ["From", place],
  ];
  rows.forEach(([label, value]) => {
    if (value === undefined || value === "") return; // skip missing fields
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.textContent = value;
    details.append(dt, dd);
  });

  info.append(h3, details);
  wrapper.append(img, info);
  userBody.append(wrapper);
}

// ---------- Loaders (async/await + try/catch/finally) ----------
async function loadQuote() {
  showLoading(quoteBody);
  try {
    const quote = await getJSON(QUOTE_URL);
    renderQuote(quote);
  } catch (err) {
    log(`Quote failed: ${err.message}`, "fail");
    showError(quoteBody, err.message);
  }
}
async function loadUser() {
  showLoading(userBody);
  try {
    const user = await getJSON(USER_URL);
    renderUser(user);
  } catch (err) {
    log(`User failed: ${err.message}`, "fail");
    showError(userBody, err.message);
  }
}

// Promise.all: both in parallel; if one fails, both show an error
async function loadBoth() {
  setButtonsDisabled(true);
  showLoading(quoteBody);
  showLoading(userBody);
  const start = performance.now();
  try {
    const [quote, user] = await Promise.all([getJSON(QUOTE_URL), getJSON(USER_URL)]);
    renderQuote(quote);
    renderUser(user);
    log(`Promise.all finished in ${Math.round(performance.now() - start)} ms`, "ok");
  } catch (err) {
    log(`Promise.all rejected: ${err.message}`, "fail");
    showError(quoteBody, err.message);
    showError(userBody, err.message);
  } finally {
    setButtonsDisabled(false); // always re-enable
  }
}

// Promise.allSettled: each card succeeds or fails on its own
async function loadBothSafely() {
  setButtonsDisabled(true);
  showLoading(quoteBody);
  showLoading(userBody);

  const [quoteResult, userResult] = await Promise.allSettled([
    getJSON(QUOTE_URL),
    getJSON(USER_URL),
  ]);

  if (quoteResult.status === "fulfilled") renderQuote(quoteResult.value);
  else showError(quoteBody, quoteResult.reason.message);

  if (userResult.status === "fulfilled") renderUser(userResult.value);
  else showError(userBody, userResult.reason.message);

  log(`allSettled: quote=${quoteResult.status}, user=${userResult.status}`);
  setButtonsDisabled(false);
}

// ---------- Clipboard API ----------
async function copyQuote() {
  if (!currentQuote) return;
  try {
    await navigator.clipboard.writeText(`"${currentQuote.content}" - ${currentQuote.author}`);
    copyBtn.textContent = "Copied!";
  } catch {
    copyBtn.textContent = "Copy failed";
  }
  // callback-based timer resets the label
  setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
}

// ---------- Web Storage API (favourites) ----------
function getFavourites() {
  try {
        return JSON.parse(localStorage.getItem("favQuotes")) || [];
  } catch {
    return [];
  }
}

function saveFavourites(list) {
  try {
    localStorage.setItem("favQuotes", JSON.stringify(list));
  } catch {
    log("Could not save to localStorage", "fail");
  }
}

function renderFavourites() {
  const favourites = getFavourites();
  favList.innerHTML = "";
  favourites.forEach((q) => {
    const li = document.createElement("li");
    li.textContent = `“${q.content}” — ${q.author}`;
    favList.append(li);
  });
  favCount.textContent = favourites.length;
}

function saveCurrentQuote() {
  if (!currentQuote) return;
  const favourites = getFavourites();
  const exists = favourites.some((q) => q.content === currentQuote.content);
  if (!exists) {
    favourites.unshift(currentQuote);
    saveFavourites(favourites);
    renderFavourites();
    log("Saved quote to favourites", "ok");
  }
}

// ---------- Event listeners (callbacks) ----------
$("#btn-quote").addEventListener("click", loadQuote);
$("#btn-user").addEventListener("click", loadUser);
$("#btn-both").addEventListener("click", loadBoth);
$("#btn-settled").addEventListener("click", loadBothSafely);
copyBtn.addEventListener("click", copyQuote);
saveBtn.addEventListener("click", saveCurrentQuote);
$("#btn-clear").addEventListener("click", () => {
  saveFavourites([]);
  renderFavourites();
});

// ---------- Start ----------
renderFavourites();
loadBoth();