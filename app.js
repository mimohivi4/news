// ============================================================================
// News App - GitHub Issues Backend + Password Protection
// Articles stored as GitHub Issues (syncs across browsers)
// ============================================================================

// EDIT THESE: your GitHub username and repo name
const GITHUB_CONFIG = {
  owner: "mimohivi4",
  repo: "news",
  label: "article",
  per_page: 100
};

/*------------------------------------------------------------------
  GitHub Issues storage
------------------------------------------------------------------*/
class GitHubStorage {
  static get token() { return localStorage.getItem("gh_token") || ""; }
  static set token(v) {
    if (v) localStorage.setItem("gh_token", v);
    else localStorage.removeItem("gh_token");
  }
  static removeToken() { localStorage.removeItem("gh_token"); }

  static authHeaders() {
    const h = { Accept: "application/vnd.github+json", "Content-Type": "application/json" };
    if (this.token) h.Authorization = `Bearer ${this.token}`;
    return h;
  }

  static async request(method, path, body) {
    const url = `https://api.github.com${path}`;
    const opts = { method, headers: this.authHeaders() };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (res.status === 401) throw new Error("GitHub token invalid or missing. Enter it in Dashboard → Settings.");
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `GitHub API error: ${res.status}`);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  static async getArticles() {
    const issues = await this.request("GET",
      `/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/issues?state=all&labels=${GITHUB_CONFIG.label}&per_page=${GITHUB_CONFIG.per_page}&sort=created&direction=desc`);
    return (issues || []).map(issue => this.issueToArticle(issue));
  }

  static issueToArticle(issue) {
    let extra = {};
    try { extra = JSON.parse(issue.body || "{}"); } catch (e) {}
    return {
      id: issue.number,
      title: issue.title,
      category: extra.category || "General",
      excerpt: extra.excerpt || "",
      content: extra.content || "",
      date: extra.date || (issue.created_at ? issue.created_at.split("T")[0] : new Date().toISOString().split("T")[0]),
      slug: extra.slug || this.slugify(issue.title),
      created_at: issue.created_at,
      updated_at: issue.updated_at,
      html_url: issue.html_url
    };
  }

  static async addArticle(article) {
    const body = JSON.stringify({
      category: article.category,
      excerpt: article.excerpt,
      content: article.content,
      date: article.date,
      slug: article.slug
    });
    const issue = await this.request("POST",
      `/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/issues`,
      { title: article.title, body, labels: [GITHUB_CONFIG.label] });
    return this.issueToArticle(issue);
  }

  static async updateArticle(id, updates) {
    const bodyPayload = {};
    if (updates.title !== undefined) bodyPayload.title = updates.title;
    if (updates.category !== undefined || updates.excerpt !== undefined || updates.content !== undefined || updates.date !== undefined || updates.slug !== undefined) {
      const existing = await this.getArticle(id);
      const merged = { ...existing, ...updates };
      bodyPayload.body = JSON.stringify({
        category: merged.category,
        excerpt: merged.excerpt,
        content: merged.content,
        date: merged.date,
        slug: merged.slug
      });
    }
    await this.request("PATCH",
      `/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/issues/${id}`,
      bodyPayload);
    return true;
  }

  static async deleteArticle(id) {
    await this.request("DELETE",
      `/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/issues/${id}`);
    return true;
  }

  static async getArticle(id) {
    const issue = await this.request("GET",
      `/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/issues/${id}`);
    return this.issueToArticle(issue);
  }

  static slugify(text) {
    return String(text || "").toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/, "");
  }

  // SEO-friendly URL: /123.html (relative to site root, e.g. /news/5.html)
  static articleUrl(id) {
    return `https://${GITHUB_CONFIG.owner}.github.io/${GITHUB_CONFIG.repo}/${id}.html`;
  }
}

/*------------------------------------------------------------------
  Password protection
------------------------------------------------------------------*/
async function sha256(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}
function setDashboardPassword(hash) { localStorage.setItem("dashboard_pw_hash", hash); }
function getDashboardPasswordHash() { return localStorage.getItem("dashboard_pw_hash"); }
function removeDashboardPassword() { localStorage.removeItem("dashboard_pw_hash"); }
function setAuthed() { sessionStorage.setItem("dashboard_authed", "1"); }
function logout() { sessionStorage.removeItem("dashboard_authed"); }
function isAuthed() { return sessionStorage.getItem("dashboard_authed") === "1"; }

/*------------------------------------------------------------------
  Render sitemap links on homepage (index.html) — site.html style
------------------------------------------------------------------*/
async function renderSitemapList(containerId = "sitemapList") {
  const container = document.getElementById(containerId);
  if (!container) return;
  try {
    const articles = await GitHubStorage.getArticles();
    container.innerHTML = "";
    if (articles.length === 0) {
      container.innerHTML = '<p style="text-align:center;color:#888;">No articles yet.</p>';
      return;
    }

    // Build site.html style list
    const ul = document.createElement("ul");
    ul.style.cssText = "list-style:none; padding:0; columns:3; -webkit-columns:3; -moz-columns:3;";

    articles.forEach(a => {
      const li = document.createElement("li");
      li.style.cssText = "margin-bottom:0.4em; break-inside:avoid;";
      const aEl = document.createElement("a");
      aEl.href = GitHubStorage.articleUrl(a.id);
      aEl.textContent = a.title || a.slug || "Article";
      aEl.style.cssText = "color:#1a0dab; text-decoration:none; font-size:0.95em;";
      aEl.onmouseover = function() { this.style.textDecoration = "underline"; };
      aEl.onmouseout = function() { this.style.textDecoration = "none"; };
      li.appendChild(aEl);
      ul.appendChild(li);
    });

    container.appendChild(ul);
  } catch (e) {
    container.innerHTML = `<p style="color:#c00;">Error loading sitemap: ${escapeHtml(e.message)}</p>`;
  }
}

/*------------------------------------------------------------------
  Render article list (index.html)
------------------------------------------------------------------*/
async function renderArticleList(containerId = "articleList") {
  const container = document.getElementById(containerId);
  if (!container) return;
  try {
    const articles = await GitHubStorage.getArticles();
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
          <h2><a href="${GitHubStorage.articleUrl(a.id)}">${escapeHtml(a.title)}</a></h2>
          <div class="artinfo"><span>${escapeHtml(a.category || "General")}</span> <span>${formatDate(a.date)}</span></div>
          <p class="summary">${escapeHtml(a.excerpt || "")}</p>
          <a href="${GitHubStorage.articleUrl(a.id)}" style="color:#43a6df;">Read more &raquo;</a>
        </div>`;
      container.appendChild(el);
    });
  } catch (e) {
    container.innerHTML = `<p style="color:#c00;">Error loading articles: ${escapeHtml(e.message)}</p>`;
  }
}

/*------------------------------------------------------------------
  Render a single article (article.html)
------------------------------------------------------------------*/
async function renderArticle(id) {
  const container = document.getElementById("articleView");
  const titleEl = document.getElementById("pageTitle");
  try {
    const article = await GitHubStorage.getArticle(id);
    if (titleEl) titleEl.textContent = article.title;
    document.title = article.title + " | News";
    if (container) {
      container.innerHTML = `
        <div id="name"><h1>${escapeHtml(article.title)}</h1></div>
        <div class="artinfo"><span>${escapeHtml(article.category || "General")}</span> <span>${formatDate(article.date)}</span></div>
        <div class="artCon">${article.content}</div>
        <div class="pages" style="margin-top:20px;">
          <a href="index.html">&laquo; Back to news list</a>
        </div>`;
    }
    addNewsSchema(article);
  } catch (e) {
    if (container) container.innerHTML = `<p style="color:#c00;">Error loading article: ${escapeHtml(e.message)}</p>`;
    if (titleEl) titleEl.textContent = "Article not found";
  }
}

/*------------------------------------------------------------------
  JSON-LD NewsArticle schema
------------------------------------------------------------------*/
function addNewsSchema(article) {
  const existing = document.querySelector('script[type="application/ld+json"][data-news-schema]');
  if (existing) existing.remove();
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": article.title || "",
    "image": `https://${GITHUB_CONFIG.owner}.github.io/${GITHUB_CONFIG.repo}/`,
    "datePublished": article.date || new Date().toISOString().split("T")[0],
    "dateModified": article.date || new Date().toISOString().split("T")[0],
    "author": { "@type": "Person", "name": GITHUB_CONFIG.owner },
    "publisher": {
      "@type": "Organization",
      "name": `${GITHUB_CONFIG.owner} News`,
      "logo": { "@type": "ImageObject", "url": `https://${GITHUB_CONFIG.owner}.github.io/${GITHUB_CONFIG.repo}/` }
    },
    "description": article.excerpt || "",
    "articleBody": article.content || "",
    "mainEntityOfPage": { "@type": "WebPage", "@id": GitHubStorage.articleUrl(article.id) }
  };
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.setAttribute("data-news-schema", "true");
  script.text = JSON.stringify(schema);
  document.head.appendChild(script);
}

/*------------------------------------------------------------------
  Generate sitemap.xml — custom folder format
------------------------------------------------------------------*/
async function generateSitemap() {
  const articles = await GitHubStorage.getArticles();
  const now = new Date().toISOString().split("T")[0];
  const base = `https://${GITHUB_CONFIG.owner}.github.io/${GITHUB_CONFIG.repo}`;
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  // Homepage
  xml += `  <url>\n    <loc>${base}/</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>always</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;

  // Articles — custom format: /news/123.html
  articles.forEach(a => {
    xml += `  <url>\n    <loc>${GitHubStorage.articleUrl(a.id)}</loc>\n    <lastmod>${a.date || now}</lastmod>\n    <changefreq>always</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
  });

  xml += "</urlset>";
  const blob = new Blob([xml], { type: "application/xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "sitemap.xml";
  document.body.appendChild(a); a.click();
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
  setTimeout(() => { container.innerHTML = ""; }, 5000);
}
