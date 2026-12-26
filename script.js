/* ==========================================================
   BookNook - script.js
   ========================================================== */

const STORAGE_KEYS = {
  watchlist: "booknook_watchlist",
  reviews: "booknook_reviews",
  theme: "booknook_theme"
};

const cover = (isbn) => `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;

const BOOKS = [
  { id: 1, title: "To Kill a Mockingbird", author: "Harper Lee", genre: "Classic", rating: 4.8,
    cover: cover("9780061120084"),
    description: "A young girl in the Depression-era South watches her father defend a Black man falsely accused of a terrible crime, and learns hard lessons about justice and empathy." },
  { id: 2, title: "1984", author: "George Orwell", genre: "Dystopian", rating: 4.7,
    cover: cover("9780451524935"),
    description: "In a totalitarian state where Big Brother watches everything, Winston Smith risks everything to think freely and remember the truth." },
  { id: 3, title: "Pride and Prejudice", author: "Jane Austen", genre: "Romance", rating: 4.6,
    cover: cover("9780141439518"),
    description: "Elizabeth Bennet navigates family pressure, class, and first impressions in a witty romance with the proud Mr. Darcy." },
  { id: 4, title: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Classic", rating: 4.4,
    cover: cover("9780743273565"),
    description: "Jay Gatsby's lavish parties hide a longing for the past in this portrait of ambition and illusion in the Jazz Age." },
  { id: 5, title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy", rating: 4.8,
    cover: cover("9780547928227"),
    description: "Bilbo Baggins leaves his comfortable hobbit-hole to help a band of dwarves reclaim their treasure from the dragon Smaug." },
  { id: 6, title: "Harry Potter and the Sorcerer's Stone", author: "J.K. Rowling", genre: "Fantasy", rating: 4.9,
    cover: cover("9780590353427"),
    description: "An orphaned boy discovers he is a wizard and begins his first year at Hogwarts, where a hidden secret waits." },
  { id: 7, title: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Classic", rating: 4.0,
    cover: cover("9780316769488"),
    description: "Holden Caulfield wanders New York after leaving prep school, struggling with alienation and the loss of innocence." },
  { id: 8, title: "The Alchemist", author: "Paulo Coelho", genre: "Adventure", rating: 4.5,
    cover: cover("9780062315007"),
    description: "A shepherd boy named Santiago travels from Spain to Egypt in search of treasure and learns to follow his dreams." },
  { id: 9, title: "Dune", author: "Frank Herbert", genre: "Sci-Fi", rating: 4.7,
    cover: cover("9780441013593"),
    description: "On the desert planet Arrakis, young Paul Atreides is drawn into a struggle over the universe's most valuable substance." },
  { id: 10, title: "The Hunger Games", author: "Suzanne Collins", genre: "Dystopian", rating: 4.6,
    cover: cover("9780439023528"),
    description: "Katniss Everdeen volunteers to take her sister's place in a televised fight to the death run by the Capitol." },
  { id: 11, title: "Brave New World", author: "Aldous Huxley", genre: "Dystopian", rating: 4.3,
    cover: cover("9780060850524"),
    description: "A future society engineered for stability and pleasure is questioned by an outsider who values freedom and feeling." },
  { id: 12, title: "The Book Thief", author: "Markus Zusak", genre: "Historical", rating: 4.8,
    cover: cover("9780375842207"),
    description: "Narrated by Death, this story follows a young girl in Nazi Germany who finds comfort in stealing books and sharing words." },
  { id: 13, title: "Atomic Habits", author: "James Clear", genre: "Self-Help", rating: 4.8,
    cover: cover("9780735211292"),
    description: "A practical guide to building good habits and breaking bad ones through small, consistent changes." },
  { id: 14, title: "Sapiens", author: "Yuval Noah Harari", genre: "Non-Fiction", rating: 4.6,
    cover: cover("9780062316110"),
    description: "A sweeping history of humankind, from the Stone Age to the modern era, and how we came to dominate the planet." },
  { id: 15, title: "The Kite Runner", author: "Khaled Hosseini", genre: "Drama", rating: 4.7,
    cover: cover("9781594631931"),
    description: "Amir's friendship with Hassan in Kabul is broken by a betrayal he spends decades trying to redeem." }
];

const FALLBACK_COVER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='200' height='300'>" +
    "<rect width='200' height='300' fill='#e2e8f0'/>" +
    "<text x='100' y='155' font-size='48' text-anchor='middle'>📚</text></svg>"
  );

/* ---------- Helpers ---------- */
function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value == null ? "" : String(value);
  return div.innerHTML;
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error("Storage read failed:", err);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error("Storage write failed:", err);
    showToast("Could not save your data. Storage may be full.", "error");
    return false;
  }
}

function formatDate(iso) {
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

/* ---------- Books ---------- */
function getBooks() {
  return BOOKS.slice();
}

function getBookById(id) {
  return BOOKS.find((b) => b.id === Number(id)) || null;
}

/* ---------- Watchlist (stores array of book ids) ---------- */
function getWatchlist() {
  const ids = readStorage(STORAGE_KEYS.watchlist, []);
  return Array.isArray(ids) ? ids : [];
}

function isInWatchlist(id) {
  return getWatchlist().includes(Number(id));
}

function addToWatchlist(id) {
  id = Number(id);
  const book = getBookById(id);
  if (!book) return false;
  const list = getWatchlist();
  if (list.includes(id)) {
    showToast(`"${book.title}" is already in your watchlist.`, "info");
    return false;
  }
  list.push(id);
  if (writeStorage(STORAGE_KEYS.watchlist, list)) {
    showToast(`Added "${book.title}" to your watchlist.`, "success");
    return true;
  }
  return false;
}

function removeFromWatchlist(id) {
  id = Number(id);
  const book = getBookById(id);
  const list = getWatchlist();
  if (!list.includes(id)) return false;
  const updated = list.filter((x) => x !== id);
  if (writeStorage(STORAGE_KEYS.watchlist, updated)) {
    showToast(`Removed "${book ? book.title : "book"}" from your watchlist.`, "info");
    return true;
  }
  return false;
}

/* ---------- Reviews ---------- */
function seedReviews() {
  return [
    { id: "seed-1", bookId: 2, user: "Amina", rating: 5, spoiler: false,
      text: "Chilling and more relevant than ever. A must-read.", date: "2026-11-02T10:00:00Z" },
    { id: "seed-2", bookId: 9, user: "Bilal", rating: 5, spoiler: true,
      text: "The twist with Paul's destiny completely changed how I saw the whole story.", date: "2026-11-20T14:30:00Z" },
    { id: "seed-3", bookId: 13, user: "Sara", rating: 4, spoiler: false,
      text: "Simple, actionable ideas. The habit stacking tip helped me right away.", date: "2026-12-01T08:15:00Z" }
  ];
}

function getReviews() {
  const stored = readStorage(STORAGE_KEYS.reviews, null);
  if (stored === null) {
    const seeded = seedReviews();
    writeStorage(STORAGE_KEYS.reviews, seeded);
    return seeded;
  }
  return Array.isArray(stored) ? stored : [];
}

function saveReviews(reviews) {
  return writeStorage(STORAGE_KEYS.reviews, Array.isArray(reviews) ? reviews : []);
}

/* ---------- Toast ---------- */
function showToast(message, type = "info", duration = 3000) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ---------- Rendering ---------- */
function emptyState(icon, title, message, linkHref, linkText) {
  return `
    <div class="empty-state">
      <div class="empty-icon" aria-hidden="true">${icon}</div>
      <h3>${escapeHTML(title)}</h3>
      <p>${escapeHTML(message)}</p>
      ${linkHref ? `<a class="btn btn-primary" href="${linkHref}">${escapeHTML(linkText)}</a>` : ""}
    </div>`;
}

function bookCardHTML(book, { showRemove = false } = {}) {
  const saved = isInWatchlist(book.id);
  const action = showRemove
    ? `<button class="btn btn-outline btn-sm" data-action="remove-watchlist" data-id="${book.id}">Remove</button>`
    : `<button class="btn ${saved ? "btn-secondary" : "btn-primary"} btn-sm" data-action="toggle-watchlist" data-id="${book.id}">
         ${saved ? "✓ In Watchlist" : "+ Watchlist"}
       </button>`;
  return `
    <article class="book-card">
      <a class="book-cover" href="book-details.html?id=${book.id}" aria-label="View ${escapeHTML(book.title)}">
        <img src="${escapeHTML(book.cover)}" alt="Cover of ${escapeHTML(book.title)}" loading="lazy"
             onerror="this.onerror=null;this.src='${FALLBACK_COVER}'">
      </a>
      <div class="book-info">
        <h3 class="book-title"><a href="book-details.html?id=${book.id}">${escapeHTML(book.title)}</a></h3>
        <p class="book-author">${escapeHTML(book.author)}</p>
        <div class="book-meta">
          <span class="badge">${escapeHTML(book.genre)}</span>
          <span class="rating" aria-label="Rating ${book.rating} out of 5">★ ${Number(book.rating).toFixed(1)}</span>
        </div>
        <p class="book-desc">${escapeHTML(book.description)}</p>
        <div class="book-actions">
          ${action}
          <a class="btn btn-secondary btn-sm" href="book-details.html?id=${book.id}">Details</a>
        </div>
      </div>
    </article>`;
}

function renderBooks(containerId, books = getBooks()) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = books.length
    ? books.map((b) => bookCardHTML(b)).join("")
    : emptyState("🔍", "No books found", "Try a different search or genre filter.");
}

let watchlistContainerId = null;

function renderWatchlist(containerId = watchlistContainerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  watchlistContainerId = containerId;
  const books = getWatchlist().map(getBookById).filter(Boolean);
  container.innerHTML = books.length
    ? books.map((b) => bookCardHTML(b, { showRemove: true })).join("")
    : emptyState("📖", "Your watchlist is empty",
        "Save books you want to read and they will appear here.", "explore.html", "Explore Books");
}

function reviewCardHTML(review) {
  const book = getBookById(review.bookId);
  const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
  const text = escapeHTML(review.text);
  const body = review.spoiler
    ? `<p class="review-text spoiler-blur" data-spoiler-text title="Click to reveal spoiler">${text}</p>
       <button class="btn btn-outline btn-sm" data-action="toggle-spoiler" aria-pressed="false">Show spoiler</button>`
    : `<p class="review-text">${text}</p>`;
  return `
    <article class="review-card" data-review-id="${escapeHTML(review.id)}">
      <div class="review-header">
        <div>
          <span class="review-user">${escapeHTML(review.user)}</span>
          ${book ? `<div class="review-book">on <a href="book-details.html?id=${book.id}">${escapeHTML(book.title)}</a></div>` : ""}
        </div>
        <div>
          <span class="rating" aria-label="${review.rating} out of 5 stars">${stars}</span>
          ${review.spoiler ? '<span class="badge badge-spoiler">Spoiler</span>' : ""}
        </div>
      </div>
      ${body}
      <div class="review-date">${formatDate(review.date)}</div>
    </article>`;
}

function renderReviews(containerId, reviews = getReviews()) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const sorted = reviews.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  container.innerHTML = sorted.length
    ? `<div class="review-list">${sorted.map(reviewCardHTML).join("")}</div>`
    : emptyState("✍️", "No reviews yet", "Be the first to share your thoughts.", "write-review.html", "Write a Review");
}

/* ---------- Spoiler toggle ---------- */
function toggleSpoiler(button) {
  const card = button.closest(".review-card");
  const text = card && card.querySelector("[data-spoiler-text]");
  if (!text) return;
  const revealed = text.classList.toggle("revealed");
  button.textContent = revealed ? "Hide spoiler" : "Show spoiler";
  button.setAttribute("aria-pressed", String(revealed));
}

/* ---------- Global event handling ---------- */
function refreshWatchlistUI() {
  if (watchlistContainerId) renderWatchlist(watchlistContainerId);
  document.querySelectorAll('[data-action="toggle-watchlist"]').forEach((btn) => {
    const saved = isInWatchlist(btn.dataset.id);
    btn.textContent = saved ? "✓ In Watchlist" : "+ Watchlist";
    btn.classList.toggle("btn-primary", !saved);
    btn.classList.toggle("btn-secondary", saved);
  });
  document.dispatchEvent(new CustomEvent("watchlist:changed"));
}

document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action], [data-spoiler-text]");
  if (!target) return;

  if (target.matches("[data-spoiler-text]")) {
    const btn = target.closest(".review-card").querySelector('[data-action="toggle-spoiler"]');
    if (btn && !target.classList.contains("revealed")) toggleSpoiler(btn);
    return;
  }

  const { action, id } = target.dataset;
  if (action === "toggle-watchlist") {
    isInWatchlist(id) ? removeFromWatchlist(id) : addToWatchlist(id);
    refreshWatchlistUI();
  } else if (action === "remove-watchlist") {
    removeFromWatchlist(id);
    refreshWatchlistUI();
  } else if (action === "toggle-spoiler") {
    toggleSpoiler(target);
  }
});

/* ---------- Day/Night Theme Toggle (HCI) ---------- */
function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  if (savedTheme === "day") {
    document.body.classList.add("day-mode");
  }
  updateThemeButton();
}

function toggleTheme() {
  document.body.classList.toggle("day-mode");
  const isDay = document.body.classList.contains("day-mode");
  localStorage.setItem(STORAGE_KEYS.theme, isDay ? "day" : "night");
  showToast(isDay ? "Day Mode ON ☀️" : "Night Mode ON 🌙", "info", 2000);
  updateThemeButton();
}

function updateThemeButton() {
  const btn = document.getElementById("themeToggleBtn");
  if (!btn) return;
  const isDay = document.body.classList.contains("day-mode");
  btn.textContent = isDay ? "☀️" : "🌙";
  btn.title = isDay ? "Switch to Night Mode" : "Switch to Day Mode";
  btn.setAttribute("aria-label", btn.title);
}

/* ---------- Navbar ---------- */
function initNavbar() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a, .nav-auth a").forEach((a) => {
    if (a.getAttribute("href") === current) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });
}

/* ---------- Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavbar();
});