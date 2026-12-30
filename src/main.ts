/* main.ts — builds every page from your content. You normally don't need to edit this. */

import "@fontsource-variable/instrument-sans";
import "./style.css";
import { site } from "./content/site";
import { ui, getLang, saveLang, tr, dateLocale, type UiKey } from "./i18n";
import { getPosts, getPost, renderMarkdown, type Post } from "./posts";
import { icon } from "./icons";
import { startPattern } from "./pattern";
import type { Lang } from "./types";

let lang: Lang = getLang();
const page = document.body.dataset.page as "home" | "blog" | "post";
const home = page === "home" ? "" : "index.html";

/* ---------- Helpers ---------- */
const $ = (sel: string) => document.querySelector<HTMLElement>(sel);
const t = (key: UiKey) => ui[lang][key];

/** Escapes text so it's shown as text, never run as HTML. */
const esc = (s = "") =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const fmtDate = (d: string) =>
  new Date(d + "T00:00:00").toLocaleDateString(dateLocale[lang], { day: "numeric", month: "short", year: "numeric" });

const tags = (list: string[]) => `<ul class="tags">${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

const isExternal = (url: string) => /^https?:\/\//.test(url);
const linkAttrs = (url: string) => (isExternal(url) ? 'target="_blank" rel="noopener"' : "");

const arrow = `<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>`;

/* ---------- Shared parts ---------- */
function renderNav() {
  $("#nav")!.innerHTML = `
    <nav class="nav container">
      <a class="logo" href="${home || "#"}">${esc(site.name)}</a>
      <ul class="nav-links" id="nav-links">
        <li><a href="${home}#about">${t("navAbout")}</a></li>
        <li><a href="${home}#projects">${t("navProjects")}</a></li>
        <li><a href="${home}#experience">${t("navExperience")}</a></li>
        <li><a href="blog.html" ${page === "blog" ? 'aria-current="page"' : ""}>${t("navBlog")}</a></li>
        <li><a href="https://puzzles.jeroenvileyn.be/" target="_blank" rel="noopener">${t("puzzles")}</a></li>
        <li><a href="${home}#contact">${t("navContact")}</a></li>
      </ul>
      <button class="lang-btn" lang="${lang === "en" ? "nl" : "en"}" aria-label="${lang === "en" ? "Bekijk in het Nederlands" : "View in English"}">${lang === "en" ? "NL" : "EN"}</button>
      <button class="menu-btn" aria-expanded="false" aria-controls="nav-links">${t("menu")}</button>
    </nav>`;

  const links = $(".nav-links")!;
  const menuBtn = $(".menu-btn")!;
  const setMenu = (open: boolean) => {
    links.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links.addEventListener("click", () => setMenu(false));
  $("#nav")!.onkeydown = (e) => {
    if (e.key === "Escape" && links.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  };
  $(".lang-btn")!.addEventListener("click", () => {
    lang = lang === "en" ? "nl" : "en";
    saveLang(lang);
    render();
    $(".lang-btn")!.focus();
  });
}

function renderFooter() {
  $("#footer")!.innerHTML = `
    <div class="container footer">
      <span>© ${new Date().getFullYear()} ${esc(site.name)}</span>
      <span>${t("footerNote")}</span>
    </div>`;
}

/** One line in a list: used for certificates, experience and posts, so they all look the same. */
const row = (r: { side: string; title: string; heading?: "h2" | "h3"; text: string[]; url?: string; end?: string }) => {
  const h = r.heading ?? "h3";
  const inner = `
    <span class="row-side">${r.side}</span>
    <div><${h}>${esc(r.title)}</${h}>${r.text.filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join("")}</div>
    ${r.end || r.url ? `<span class="row-end">${r.end ?? ""}${r.url ? arrow : ""}</span>` : ""}`;
  return r.url ? `<a class="row" href="${esc(r.url)}" ${linkAttrs(r.url)}>${inner}</a>` : `<div class="row">${inner}</div>`;
};

const postRow = (p: Post, heading: "h2" | "h3") =>
  row({ side: fmtDate(p.date), title: p.title, heading, text: [p.summary], url: `post.html?slug=${encodeURIComponent(p.slug)}` });

/* ---------- Home page ---------- */
function renderHome() {
  document.title = `${site.name} — ${tr(site.role, lang)}`;
  const cv = site.cv?.[lang] || site.cv?.en;

  $("#hero-content")!.innerHTML = `
    <div class="hero-text">
      <h1>${esc(site.name)}</h1>
      <p class="lead"><strong>${esc(tr(site.role, lang))}</strong> ${esc(tr(site.tagline, lang))}</p>
      <div class="actions">
        <a class="btn primary" href="#projects">${t("viewProjects")}</a>
        <a class="btn" href="#contact">${t("getInTouch")}</a>
        ${cv ? `<a class="btn" href="${esc(cv)}" download>${t("downloadCv")}</a>` : ""}
      </div>
      ${site.status ? `<p class="status">${esc(tr(site.status, lang))}</p>` : ""}
    </div>`;

  $("#highlights")!.innerHTML = (site.highlights ?? []).map((h) => `
    <li><a class="row" href="${esc(h.url)}">
      ${icon(h.icon)}
      <div><strong>${esc(tr(h.title, lang))}</strong><p>${esc(tr(h.text, lang))}</p></div>
      <span class="row-end">${arrow}</span>
    </a></li>`).join("");

  $("#about-title")!.textContent = t("aboutTitle");
  $("#about-content")!.innerHTML = `
    <div class="panel about-text">
      ${site.photo ? `<img class="photo" src="${esc(site.photo)}" alt="${esc(site.name)}">` : ""}
      ${site.about.map((p) => `<p>${esc(tr(p, lang))}</p>`).join("")}
      <dl>
        <div><dt>${t("location")}</dt><dd>${esc(tr(site.location, lang))}</dd></div>
        <div><dt>${t("focus")}</dt><dd>${site.focus.map((f) => esc(tr(f, lang))).join(", ")}</dd></div>
      </dl>
    </div>
    <div class="panel">
      <p class="skills-title">${t("skills")}</p>
      <div class="skills">
      ${site.skills.map((s) => `
        <div>
          <h3>${esc(tr(s.group, lang))}</h3>
          <ul>${s.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>`).join("")}
      </div>
    </div>
    ${site.certifications.length ? `
      <div class="panel rows certs">
        ${site.certifications.map((x) => row({
          side: icon("certificate") + t("certifications"),
          title: x.name,
          text: [x.issuer + (x.year ? `, ${x.year}` : "")],
          url: x.url,
          end: `<span class="badge ${x.status}">${t(`status-${x.status}`)}</span>`,
        })).join("")}
      </div>` : ""}`;

  $("#projects-title")!.textContent = t("projectsTitle");
  const linkLabel = { code: t("linkCode"), writeup: t("linkWriteup"), demo: t("linkDemo") };
  $("#project-list")!.innerHTML = site.projects.map((p) => {
    const links = (Object.entries(p.links) as [keyof typeof linkLabel, string | undefined][]).filter(([, url]) => url);
    return `
    <article class="panel project">
      <div class="project-text">
        <p class="category">${icon(p.icon)}${esc(tr(p.category, lang))}</p>
        <h3>${esc(tr(p.title, lang))}</h3>
        <p>${esc(tr(p.description, lang))}</p>
        ${p.details?.length ? `
          <details>
            <summary><span class="when-closed">${t("showMore")}</span><span class="when-open">${t("showLess")}</span></summary>
            ${p.details.map((d) => `<p>${esc(tr(d, lang))}</p>`).join("")}
          </details>` : ""}
      </div>
      <footer>
        ${tags(p.tags)}
        ${links.length ? `<p class="project-links">${links.map(([k, url]) => `<a class="text-link" href="${esc(url)}" ${linkAttrs(url!)}>${linkLabel[k]}${arrow}</a>`).join("")}</p>` : ""}
      </footer>
    </article>`;
  }).join("");

  $("#experience-title")!.textContent = t("experienceTitle");
  $("#timeline")!.innerHTML = site.timeline.map((x) => `
    <li>${row({ side: icon("education") + esc(tr(x.when, lang)), title: tr(x.title, lang), text: [x.place, tr(x.text, lang)] })}</li>`).join("");

  $("#blog-title")!.textContent = t("latestPosts");
  $("#all-posts-link")!.innerHTML = t("allPosts") + arrow;
  $("#latest-posts")!.innerHTML = getPosts().slice(0, 3).map((p) => postRow(p, "h3")).join("") || `<p class="muted">${t("noPosts")}</p>`;

  const c = site.contact;
  $("#contact-content")!.innerHTML = `
    <div>
      <h2>${t("contactTitle")}</h2>
      <p>${esc(tr(c.intro, lang))}</p>
    </div>
    <div>
      <a class="email" href="mailto:${esc(c.email)}">${esc(c.email)}</a>
      <ul class="contact-links">
        ${c.links.map((l) => `<li><a class="btn" href="${esc(l.url)}" ${linkAttrs(l.url)}>${esc(l.label)}</a></li>`).join("")}
      </ul>
    ${c.pgp ? `<p class="pgp">PGP: ${esc(c.pgp)}</p>` : ""}
    </div>`;
}

/* ---------- Blog list ---------- */
let activeTag = "";
function renderBlog() {
  document.title = `Blog — ${site.name}`;
  $("#blog-intro")!.textContent = t("blogIntro");
  const posts = getPosts();
  const allTags = [...new Set(posts.flatMap((p) => p.tags))];
  const filter = $("#tag-filter")!;
  filter.innerHTML = [["", t("all")], ...allTags.map((x) => [x, x])]
    .map(([value, label]) => `<button aria-pressed="${value === activeTag}" data-tag="${esc(value)}">${esc(label)}</button>`)
    .join("");
  filter.onclick = (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!btn) return;
    activeTag = btn.dataset.tag ?? "";
    renderBlog();
    filter.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  };
  const shown = posts.filter((p) => !activeTag || p.tags.includes(activeTag));
  $("#all-posts")!.innerHTML = shown.map((p) => postRow(p, "h2")).join("") || `<p class="muted">${t("noPosts")}</p>`;
}

/* ---------- Single post ---------- */
function renderPost() {
  $("#back-link")!.textContent = t("backToPosts");
  const slug = new URLSearchParams(location.search).get("slug") ?? "";
  const post = getPost(slug);
  const el = $("#post")!;
  if (!post) {
    document.title = t("notFound");
    el.innerHTML = `<h1>${t("notFound")}</h1>`;
    return;
  }
  document.title = `${post.title} — ${site.name}`;
  el.innerHTML = `
    <time datetime="${esc(post.date)}">${fmtDate(post.date)}</time>
    <h1>${esc(post.title)}</h1>
    ${tags(post.tags)}
    <div class="post-body">${renderMarkdown(post.body)}</div>`;
}

/* ---------- Start ---------- */
function render() {
  document.documentElement.lang = lang;
  renderNav();
  renderFooter();
  if (page === "home") renderHome();
  if (page === "blog") renderBlog();
  if (page === "post") renderPost();
}

render();

const pattern = document.querySelector<HTMLCanvasElement>("#pattern");
if (pattern) startPattern(pattern);

// The menu bar gets a background once the page is scrolled.
const onScroll = () => $("#nav")!.classList.toggle("scrolled", scrollY > 24);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// The page is built by script, so jump to #projects, #about... once the sections have their content.
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
