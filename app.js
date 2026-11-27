// ============================================================================
// News App - Core Logic (client-side, runs on GitHub Pages)
// Data is stored in browser localStorage so the dashboard works without a server.
// ============================================================================

// EDIT THIS: your GitHub Pages site URL (used in sitemap.xml and article links)
const SITE_URL = "https://mimohivi4.github.io/news";

const STORAGE_KEYS = {
  articles: "news_articles",
  redirects: "news_redirects"
};

/*------------------------------------------------------------------
  Storage helpers
------------------------------------------------------------------*/
class NewsStorage {
  static getArticles() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.articles);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  static saveArticles(articles) {
    localStorage.setItem(STORAGE_KEYS.articles, JSON.stringify(articles));
  }
  static getRedirects() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.redirects);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  static saveRedirects(redirects) {
    localStorage.setItem(STORAGE_KEYS.redirects, JSON.stringify(redirects));
  }
  static addArticle(article) {
    const articles = this.getArticles();
    article.id = Date.now();
    article.date = article.date || new Date().toISOString().split("T")[0];
    article.slug = article.slug || this.slugify(article.title);
    articles.unshift(article); // newest first
    this.saveArticles(articles);
    return article;
  }
  static updateArticle(id, updates) {
    const articles = this.getArticles();
    const idx = articles.findIndex(a => a.id == id);
    if (idx === -1) return false;
    articles[idx] = { ...articles[idx], ...updates, id: Number(id) };
    this.saveArticles(articles);
    return true;
  }
  static deleteArticle(id) {
    let articles = this.getArticles();
    articles = articles.filter(a => a.id != id);
    this.saveArticles(articles);
  }
  static getArticle(id) {
    return this.getArticles().find(a => a.id == id);
  }
  static addRedirect(from, to) {
    const redirects = this.getRedirects();
    redirects.push({ from, to, created: new Date().toISOString() });
    this.saveRedirects(redirects);
  }
  static removeRedirect(index) {
    const redirects = this.getRedirects();
    redirects.splice(index, 1);
    this.saveRedirects(redirects);
  }
  static findRedirect(path) {
    return this.getRedirects().find(r => r.from === path);
  }
  static slugify(text) {
    return String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/, "");
  }
}

/*------------------------------------------------------------------
  Seed default data if nothing stored yet
------------------------------------------------------------------*/
function seedDefaultData() {
  if (NewsStorage.getArticles().length === 0) {
    NewsStorage.saveArticles([
      {
        id: 1,
        title: "Welcome to your news site",
        content: "<p>This is your first news article. Log in to the <strong>Dashboard</strong> to add more articles, generate a sitemap, and set up 302 redirects.</p>",
        excerpt: "Welcome to your news site. Manage everything from the dashboard.",
        category: "General",
        date: new Date().toISOString().split("T")[0],
        slug: "welcome-to-your-news-site"
      }
    ]);
  }
  if (NewsStorage.getRedirects().length === 0) {
    NewsStorage.saveRedirects([]);
  }
}

/*------------------------------------------------------------------
  Render article list (used by index.html)
------------------------------------------------------------------*/
function renderArticleList(containerId = "articleList") {
  const container = document.getElementById(containerId);
  if (!container) return;
  const articles = NewsStorage.getArticles();
  container.innerHTML = "";
  if (articles.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:#888;">No articles yet. <a href="dashboard.html">Go to dashboard</a> to add one.</p>';
    return;
  }
  articles.forEach(a => {
    const el = document.createElement("div");
    el.className = "listBox-item";
    el.innerHTML = `
      <div class="listBox">
        <h2><a href="article.html?id=${a.id}">${escapeHtml(a.title)}</a></h2>
        <div class="artinfo"><span>${escapeHtml(a.category || "General")}</span> <span>${formatDate(a.date)}</span></div>
        <p class="summary">${escapeHtml(a.excerpt || "")}</p>
        <a href="article.html?id=${a.id}" style="color:#43a6df;">Read more &raquo;</a>
      </div>
    `;
    container.appendChild(el);
  });
}

/*------------------------------------------------------------------
  Render a single article (used by article.html)
------------------------------------------------------------------*/
function renderArticle(id) {
  const article = NewsStorage.getArticle(id);
  const container = document.getElementById("articleView");
  const titleEl = document.getElementById("pageTitle");
  if (!article) {
    if (container) container.innerHTML = '<p style="color:#c00;">Article not found.</p>';
    if (titleEl) titleEl.textContent = "Article not found";
    return;
  }
  if (titleEl) titleEl.textContent = article.title;
  document.title = article.title + " | News";
  if (container) {
    container.innerHTML = `
      <div id="name"><h1>${escapeHtml(article.title)}</h1></div>
      <div class="artinfo"><span>${escapeHtml(article.category || "General")}</span> <span>${formatDate(article.date)}</span></div>
      <div class="artCon">${article.content}</div>
      <div class="pages" style="margin-top:20px;">
        <a href="index.html">&laquo; Back to news list</a>
      </div>
    `;
  }
  addNewsSchema(article);
}

/*------------------------------------------------------------------
  JSON-LD NewsArticle schema (helps Google index articles faster)
------------------------------------------------------------------*/
function addNewsSchema(article) {
  // Remove any existing schema to avoid duplicates
  const existing = document.querySelector('script[type="application/ld+json"][data-news-schema]');
  if (existing) existing.remove();

  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": article.title || "",
    "image": SITE_URL + "/",
    "datePublished": article.date || new Date().toISOString().split("T")[0],
    "dateModified": article.date || new Date().toISOString().split("T")[0],
    "author": {
      "@type": "Person",
      "name": "mimohivi4"
    },
    "publisher": {
      "@type": "Organization",
      "name": "mimohivi4 News",
      "logo": {
        "@type": "ImageObject",
        "url": SITE_URL + "/"
      }
    },
    "description": article.excerpt || "",
    "articleBody": article.content || "",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": SITE_URL + "/article.html?id=" + article.id
    }
  };

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.setAttribute("data-news-schema", "true");
  script.text = JSON.stringify(schema);
  document.head.appendChild(script);
}

/*------------------------------------------------------------------
  Generate sitemap.xml and trigger download
------------------------------------------------------------------*/
function generateSitemap() {
  const articles = NewsStorage.getArticles();
  const now = new Date().toISOString().split("T")[0];
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  // Homepage
  xml += `  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>always</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;

  // Articles
  articles.forEach(a => {
    xml += `  <url>\n    <loc>${SITE_URL}/article.html?id=${a.id}</loc>\n    <lastmod>${a.date || now}</lastmod>\n    <changefreq>always</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  xml += "</urlset>";

  const blob = new Blob([xml], { type: "application/xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sitemap.xml";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return xml;
}

/*------------------------------------------------------------------
  Utilities
------------------------------------------------------------------*/
function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function escapeHtml(text) {
  if (text == null) return "";
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

function showAlert(containerId, message, type = "success") {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `<div class="alert ${type}">${escapeHtml(message)}</div>`;
  setTimeout(() => { container.innerHTML = ""; }, 4000);
}
