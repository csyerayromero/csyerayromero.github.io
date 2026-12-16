const grid = document.querySelector("#project-grid");
const filters = document.querySelector("#filters");
const count = document.querySelector("#result-count");
const dialog = document.querySelector("#project-dialog");
const dialogContent = document.querySelector("#dialog-content");

let projects = [];
let activeFilter = "all";

document.querySelector("#year").textContent = new Date().getFullYear();
document
  .querySelector("#dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

async function loadProjects() {
  try {
    const response = await fetch("projects/index.json");
    if (!response.ok)
      throw new Error(`Could not load project index (${response.status})`);
    const filenames = await response.json();
    projects = await Promise.all(filenames.map(loadMarkdown));
    projects = projects.filter(Boolean);
    buildFilters();
    renderProjects();
    enrichGitHubCards();
  } catch (error) {
    grid.innerHTML = `<p class="empty-state">Couldn't load the project collection. Run this site through a local web server rather than opening index.html directly. <br><br>${escapeHTML(error.message)}</p>`;
  }
}

async function loadMarkdown(filename) {
  const response = await fetch(`projects/${encodeURIComponent(filename)}`);
  if (!response.ok) {
    console.error("Failed to load:", response.url, response.status);
    return null;
  }
  const source = await response.text();
  return parseProjectMarkdown(source, filename);
}

// Small front-matter + Markdown reader; deliberately dependency-free.
function parseProjectMarkdown(source, filename) {
  const match = source.match(
    /^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n)?([\s\S]*)$/,
  );
  if (!match) throw new Error(`${filename} is missing its --- front matter.`);
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      value = value.replace(/^["']|["']$/g, "");
    }
    data[key] = value;
  }
  data.tags = Array.isArray(data.tags) ? data.tags : [];
  data.body = match[2].trim();
  data.filename = filename;
  return data;
}

function buildFilters() {
  const categories = [
    ...new Set(projects.map((project) => project.category).filter(Boolean)),
  ].sort();
  filters.innerHTML = "";
  [
    ["all", "All"],
    ...categories.map((category) => [category, category]),
  ].forEach(([value, label]) => {
    const button = document.createElement("button");
    button.className = `filter${value === activeFilter ? " is-active" : ""}`;
    button.dataset.filter = value;
    button.textContent = label;
    button.addEventListener("click", () => {
      activeFilter = value;
      filters
        .querySelectorAll("button")
        .forEach((item) => item.classList.toggle("is-active", item === button));
      renderProjects();
    });
    filters.appendChild(button);
  });
}

function renderProjects() {
  const visible = projects.filter(
    (project) => activeFilter === "all" || project.category === activeFilter,
  );
  count.textContent = `${String(visible.length).padStart(2, "0")} ITEMS`;
  grid.innerHTML = "";
  if (!visible.length) {
    grid.innerHTML = '<p class="empty-state">Nothing in this category yet.</p>';
    return;
  }
  visible.forEach((project) => grid.appendChild(createCard(project)));
}

function createCard(project) {
  const article = document.createElement("article");
  article.className = "project-card";

  const imageLink = document.createElement("a");
  imageLink.className = "card-image-link";
  imageLink.href = project.url || "#";
  imageLink.target = "_blank";
  imageLink.rel = "noopener noreferrer";
  imageLink.setAttribute("aria-label", `Open ${project.title}`);

  if (project.image) {
    const image = document.createElement("img");
    image.className = "card-image";
    image.src = project.image;
    image.alt = project.image_alt || project.title;
    image.loading = "lazy";
    imageLink.appendChild(image);
  } else if (project.embed) {
    const image = document.createElement("blockquote");
    image.className = "card-image";
    image.src = project.embed;
    image.alt = project.image_alt || project.title;
    imageLink.appendChild(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "image-placeholder";
    placeholder.textContent = project.type || "Project";
    imageLink.appendChild(placeholder);
  }

  const type = document.createElement("span");
  type.className = "card-type";
  type.textContent = project.type || "Project";
  imageLink.appendChild(type);

  const body = document.createElement("div");
  body.className = "card-body";
  const meta = document.createElement("div");
  meta.className = "card-meta";
  meta.innerHTML = `<span>${escapeHTML(project.category || "Uncategorised")}</span><span>${escapeHTML(project.date || "")}</span>`;

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = project.title || "Untitled project";

  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = project.description || "";

  const tags = document.createElement("div");
  tags.className = "card-tags";
  project.tags.forEach((tag) => {
    const item = document.createElement("span");
    item.className = "tag";
    item.textContent = tag;
    tags.appendChild(item);
  });

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";
  const link = document.createElement("a");
  link.className = "card-link";
  link.href = project.url || "#";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = project.link_label || "View project ↗";

  const details = document.createElement("button");
  details.className = "details-button";
  details.textContent = "Details +";
  details.addEventListener("click", () => openDetails(project));

  bottom.append(link, details);
  body.append(meta, title, description, tags, bottom);
  article.append(imageLink, body);

  if (project.type === "github" && project.repo) {
    const stats = document.createElement("span");
    stats.className = "github-stats";
    stats.dataset.repo = project.repo;
    stats.textContent = "GitHub";
    bottom.insertBefore(stats, details);
  }
  return article;
}

function openDetails(project) {
  dialogContent.innerHTML = "";
  if (project.image) {
    const image = document.createElement("img");
    image.className = "dialog-image";
    image.src = project.image;
    image.alt = project.image_alt || project.title;
    dialogContent.appendChild(image);
  }
  const copy = document.createElement("div");
  copy.className = "dialog-copy";
  const eyebrow = document.createElement("div");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = `${project.type || "PROJECT"} / ${project.category || "UNCATEGORISED"}`;
  const title = document.createElement("h2");
  title.textContent = project.title || "Untitled project";
  const description = document.createElement("p");
  description.textContent = project.body || project.description || "";
  const actions = document.createElement("div");
  actions.className = "dialog-actions";
  if (project.url) {
    const link = document.createElement("a");
    link.className = "card-link";
    link.href = project.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = project.link_label || "Open original ↗";
    actions.appendChild(link);
  }
  copy.append(eyebrow, title, description, actions);
  dialogContent.appendChild(copy);
  dialog.showModal();
}

async function enrichGitHubCards() {
  const stats = [...document.querySelectorAll(".github-stats[data-repo]")];
  for (const element of stats) {
    try {
      const response = await fetch(
        `https://api.github.com/repos/${element.dataset.repo}`,
      );
      if (!response.ok) continue;
      const repo = await response.json();
      element.textContent = `${repo.language || "Code"}`;
    } catch {
      // The card remains useful if GitHub's API is unavailable or rate-limited.
    }
  }
}

function escapeHTML(value) {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
}

loadProjects();
