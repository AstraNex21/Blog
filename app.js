import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_CONFIG } from "./config.js";

const DEMO_POSTS = [
  {
    id: "demo-1",
    title: "Welcome to Your Blog",
    slug: "welcome-to-your-blog",
    excerpt: "A clean, fast personal blog connected to Supabase free tier.",
    content: `# Welcome\n\nThis site is currently running in **Demo Mode**.\n\n## How to connect Supabase\n\n1. Create a free project at [supabase.com](https://supabase.com)\n2. Run \`supabase-setup.sql\` in the **SQL Editor**\n3. Paste your Project URL and Anon Key into \`config.js\`\n\n> Once connected, your posts load live from PostgreSQL with Row Level Security enabled.`,
    tags: ["setup", "supabase"],
    published: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    title: "Writing Posts in Markdown",
    slug: "writing-posts-in-markdown",
    excerpt: "Format headings, code blocks, links, and quotes with simple Markdown.",
    content: `## Formatting Examples\n\nYou can write **bold**, *italic*, and \`inline code\`.\n\n\`\`\`js\nconst greeting = "Hello from Supabase!";\nconsole.log(greeting);\n\`\`\`\n\n- Clean editorial layout\n- Light & dark mode\n- Search and tag filtering`,
    tags: ["markdown", "guide"],
    published: true,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

const isConfigured =
  SUPABASE_CONFIG.url &&
  SUPABASE_CONFIG.anonKey &&
  !SUPABASE_CONFIG.url.includes("YOUR_SUPABASE_URL") &&
  !SUPABASE_CONFIG.anonKey.includes("YOUR_SUPABASE_ANON_KEY");

const supabase = isConfigured
  ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey)
  : null;

const state = {
  posts: [],
  filteredPosts: [],
  user: null,
  activeTag: null,
  searchQuery: "",
  viewMode: "slider", // "slider" | "list"
  sliderIndex: 0,
  currentPost: null,
};

const els = {
  preloader: document.getElementById("preloader"),
  preloaderTitle: document.getElementById("preloader-title"),
  railLeft: document.getElementById("rail-left"),
  railRight: document.getElementById("rail-right"),
  blogTitle: document.getElementById("blog-title"),
  blogSubtitle: document.getElementById("blog-subtitle"),
  setupBanner: document.getElementById("setup-banner"),
  statusMessage: document.getElementById("status-message"),
  sliderView: document.getElementById("slider-view"),
  listView: document.getElementById("list-view"),
  postView: document.getElementById("post-view"),
  postsGrid: document.getElementById("posts-grid"),
  tagFilters: document.getElementById("tag-filters"),
  searchDrawer: document.getElementById("search-drawer"),
  searchInput: document.getElementById("search-input"),
  searchClose: document.getElementById("search-close"),
  navPosts: document.getElementById("nav-posts"),
  navSearch: document.getElementById("nav-search"),
  modeSlider: document.getElementById("mode-slider"),
  modeList: document.getElementById("mode-list"),
  sliderPrev: document.getElementById("slider-prev"),
  sliderNext: document.getElementById("slider-next"),
  sliderCard: document.getElementById("slider-card"),
  sliderCardMedia: document.getElementById("slider-card-media"),
  sliderTitleLeft: document.getElementById("slider-title-left"),
  sliderTitleRight: document.getElementById("slider-title-right"),
  sliderCardTag: document.getElementById("slider-card-tag"),
  sliderCardExcerpt: document.getElementById("slider-card-excerpt"),
  sliderIndex: document.getElementById("slider-index"),
  sliderDate: document.getElementById("slider-date"),
  sliderTotal: document.getElementById("slider-total"),
  sliderTagTop: document.getElementById("slider-tag-top"),
  liveTimecode: document.getElementById("live-timecode"),
  readerProgressBar: document.getElementById("reader-progress-bar"),
  readerPrevBtn: document.getElementById("reader-prev-btn"),
  readerNextBtn: document.getElementById("reader-next-btn"),
  infoDrawerBtn: document.getElementById("info-drawer-btn"),
  infoDrawer: document.getElementById("info-drawer"),
  infoCloseBtn: document.getElementById("info-close-btn"),
  infoCounter: document.getElementById("info-counter"),
  infoDate: document.getElementById("info-date"),
  infoTitle: document.getElementById("info-title"),
  infoExcerpt: document.getElementById("info-excerpt"),
  infoTags: document.getElementById("info-tags"),
  postMeta: document.getElementById("post-meta"),
  postTitle: document.getElementById("post-title"),
  postTags: document.getElementById("post-tags"),
  postMedia: document.getElementById("post-media"),
  postBody: document.getElementById("post-body"),
  postAuthorActions: document.getElementById("post-author-actions"),
  backBtn: document.getElementById("back-btn"),
  homeLink: document.getElementById("home-link"),
  themeToggle: document.getElementById("theme-toggle"),
  themeLabel: document.getElementById("theme-label"),
  authBtn: document.getElementById("auth-btn"),
  authBtnLabel: document.getElementById("auth-btn-label"),
  newPostBtn: document.getElementById("new-post-btn"),
  editPostBtn: document.getElementById("edit-post-btn"),
  deletePostBtn: document.getElementById("delete-post-btn"),
  authDialog: document.getElementById("auth-dialog"),
  authForm: document.getElementById("auth-form"),
  authEmail: document.getElementById("auth-email"),
  authPassword: document.getElementById("auth-password"),
  authError: document.getElementById("auth-error"),
  editorDialog: document.getElementById("editor-dialog"),
  editorForm: document.getElementById("editor-form"),
  editorHeading: document.getElementById("editor-heading"),
  editPostId: document.getElementById("edit-post-id"),
  editTitle: document.getElementById("edit-title"),
  editSlug: document.getElementById("edit-slug"),
  editExcerpt: document.getElementById("edit-excerpt"),
  editTags: document.getElementById("edit-tags"),
  editCoverImage: document.getElementById("edit-cover-image"),
  editCoverVideo: document.getElementById("edit-cover-video"),
  editContent: document.getElementById("edit-content"),
  editPublished: document.getElementById("edit-published"),
  editorError: document.getElementById("editor-error"),
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInlineMarkdown(text) {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const safeUrl = /^https?:\/\/|^\//i.test(url.trim()) ? escapeHtml(url.trim()) : "#";
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  return out;
}

function renderMarkdown(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let inCode = false;
  let codeLines = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      closeList();
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    if (trimmed.startsWith("### ")) {
      closeList();
      html.push(`<h3>${renderInlineMarkdown(trimmed.slice(4))}</h3>`);
    } else if (trimmed.startsWith("## ")) {
      closeList();
      html.push(`<h2>${renderInlineMarkdown(trimmed.slice(3))}</h2>`);
    } else if (trimmed.startsWith("# ")) {
      closeList();
      html.push(`<h1>${renderInlineMarkdown(trimmed.slice(2))}</h1>`);
    } else if (trimmed.startsWith("> ")) {
      closeList();
      html.push(`<blockquote>${renderInlineMarkdown(trimmed.slice(2))}</blockquote>`);
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${renderInlineMarkdown(trimmed.replace(/^[-*]\s+/, ""))}</li>`);
    } else {
      closeList();
      html.push(`<p>${renderInlineMarkdown(trimmed)}</p>`);
    }
  }

  closeList();
  if (inCode && codeLines.length) {
    html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  }
  return html.join("\n");
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function splitHeadline(title) {
  const words = String(title || "").trim().split(/\s+/);
  if (words.length <= 1) return [title, ""];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

function formatMixedSerif(title) {
  const words = String(title || "").trim().split(/\s+/);
  return words
    .map((w, i) => (i % 2 === 1 ? `<em>${escapeHtml(w)}</em>` : escapeHtml(w)))
    .join(" ");
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function showStatus(msg) {
  if (!msg) {
    els.statusMessage.classList.add("hidden");
    els.statusMessage.textContent = "";
    return;
  }
  els.statusMessage.textContent = msg;
  els.statusMessage.classList.remove("hidden");
}

function initFrameRails() {
  const numbers = [];
  for (let i = 0; i <= 140; i += 10) {
    numbers.push(String(i).padStart(3, "0"));
  }
  const html = numbers.map((n) => `<span>${n}</span>`).join("");
  els.railLeft.innerHTML = html;
  els.railRight.innerHTML = html;
}

function initShuffleText() {
  document.querySelectorAll("[data-shuffle]").forEach((el) => {
    const text = el.textContent;
    el.innerHTML = Array.from(text)
      .map((ch) => {
        const display = ch === " " ? "&nbsp;" : escapeHtml(ch);
        return `<span class="shuffle-char"><span class="shuffle-char-inner">${display}</span><span class="shuffle-char-clone" aria-hidden="true">${display}</span></span>`;
      })
      .join("");
  });
}

function startLiveTimecode() {
  const start = Date.now();
  const update = () => {
    const sec = Math.floor((Date.now() - start) / 1000);
    const h = pad2(Math.floor(sec / 3600));
    const m = pad2(Math.floor((sec % 3600) / 60));
    const s = pad2(sec % 60);
    els.liveTimecode.textContent = `${h}:${m}:${s}`;
  };
  update();
  setInterval(update, 1000);
}

function runPreloaderSequence() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !window.gsap) {
    els.preloader.classList.add("hidden");
    return;
  }

  const tl = window.gsap.timeline({
    onComplete: () => els.preloader.classList.add("hidden"),
  });

  tl.fromTo(
    els.preloaderTitle,
    { y: 24, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" }
  )
    .to(els.preloader, {
      clipPath: "inset(0 0 100% 0)",
      duration: 0.55,
      delay: 0.25,
      ease: "power4.inOut",
    })
    .from(
      ".site-header, .site-footer",
      { opacity: 0, duration: 0.35, ease: "power2.out" },
      "-=0.25"
    );
}

function initTheme() {
  const saved = localStorage.getItem("blog_theme") || "dark";
  document.documentElement.setAttribute("data-theme", saved);
  els.themeLabel.textContent = saved === "dark" ? "LIGHT" : "DARK";

  els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("blog_theme", next);
    els.themeLabel.textContent = next === "dark" ? "LIGHT" : "DARK";
  });
}

function updateAuthUI() {
  if (!isConfigured) {
    els.authBtn.classList.add("hidden");
    els.newPostBtn.classList.add("hidden");
    return;
  }

  els.authBtn.classList.remove("hidden");
  if (state.user) {
    els.authBtnLabel.textContent = "SIGN OUT";
    els.newPostBtn.classList.remove("hidden");
  } else {
    els.authBtnLabel.textContent = "AUTHOR";
    els.newPostBtn.classList.add("hidden");
  }
}

async function fetchPosts() {
  showStatus("");
  if (!supabase) {
    state.posts = DEMO_POSTS;
    els.setupBanner.classList.remove("hidden");
    applyFilters();
    return;
  }

  els.setupBanner.classList.add("hidden");
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    showStatus(`Failed to load posts from Supabase: ${error.message}`);
    state.posts = [];
  } else {
    state.posts = data || [];
  }

  applyFilters();
}

function applyFilters() {
  const q = state.searchQuery.trim().toLowerCase();
  state.filteredPosts = state.posts.filter((post) => {
    const matchesTag = !state.activeTag || (post.tags || []).includes(state.activeTag);
    const matchesQuery =
      !q ||
      post.title.toLowerCase().includes(q) ||
      (post.excerpt || "").toLowerCase().includes(q) ||
      (post.content || "").toLowerCase().includes(q);
    return matchesTag && matchesQuery;
  });

  if (state.sliderIndex >= state.filteredPosts.length) {
    state.sliderIndex = 0;
  }

  renderTags();
  renderSlider();
  renderList();
}

function renderTags() {
  const tagCounts = new Map();
  state.posts.forEach((p) => {
    (p.tags || []).forEach((t) => {
      tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
    });
  });

  const tags = Array.from(tagCounts.keys()).sort();
  els.tagFilters.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = `tag-pill${state.activeTag === null ? " active" : ""}`;
  allBtn.textContent = `${state.activeTag === null ? "• " : ""}ALL (${state.posts.length})`;
  allBtn.addEventListener("click", () => {
    state.activeTag = null;
    applyFilters();
  });
  els.tagFilters.appendChild(allBtn);

  tags.forEach((tag) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isActive = state.activeTag === tag;
    btn.className = `tag-pill${isActive ? " active" : ""}`;
    btn.textContent = `${isActive ? "• " : ""}#${tag.toUpperCase()} (${tagCounts.get(tag)})`;
    btn.addEventListener("click", () => {
      state.activeTag = isActive ? null : tag;
      applyFilters();
    });
    els.tagFilters.appendChild(btn);
  });
}

function renderMediaTag(post, preferMotion = true) {
  const src = preferMotion && post.cover_video ? post.cover_video : post.cover_image;
  if (!src) return "";
  const safeSrc = escapeHtml(src);
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(src)) {
    return `<video src="${safeSrc}" autoplay muted loop playsinline></video>`;
  }
  return `<img src="${safeSrc}" alt="${escapeHtml(post.title)}" loading="lazy" />`;
}

function renderSlider(animate = false) {
  const list = state.filteredPosts;
  if (!list.length) {
    els.sliderTitleLeft.innerHTML = "No";
    els.sliderTitleRight.innerHTML = "<em>Posts</em>";
    els.sliderCardMedia.innerHTML = "";
    els.sliderCardTag.textContent = "#EMPTY";
    els.sliderCardExcerpt.textContent = "No matching posts found.";
    els.sliderIndex.textContent = "00.";
    els.sliderTotal.textContent = ".00";
    els.sliderDate.textContent = "--";
    return;
  }

  const post = list[state.sliderIndex] || list[0];
  const [left, right] = splitHeadline(post.title);

  els.sliderTitleLeft.innerHTML = formatMixedSerif(left);
  els.sliderTitleRight.innerHTML = formatMixedSerif(right);
  els.sliderCardMedia.innerHTML = renderMediaTag(post, true);
  els.sliderCardTag.textContent = (post.tags || []).length
    ? post.tags.map((t) => `#${t.toUpperCase()}`).join(" ")
    : "#ESSAY";
  els.sliderCardExcerpt.textContent = post.excerpt || "Open to read full article.";
  els.sliderIndex.textContent = `${pad2(state.sliderIndex + 1)}.`;
  els.sliderTotal.textContent = `.${pad2(list.length)}`;
  els.sliderDate.textContent = formatDate(post.created_at).toUpperCase();
  els.sliderTagTop.textContent = state.activeTag ? `#${state.activeTag.toUpperCase()}` : "ALL";

  if (animate && window.gsap) {
    window.gsap.fromTo(
      [els.sliderTitleLeft, els.sliderCard, els.sliderTitleRight],
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power3.out" }
    );
  }
}

function renderList() {
  const list = state.filteredPosts;
  if (!list.length) {
    els.postsGrid.innerHTML = `<p class="muted">NO MATCHING POSTS FOUND.</p>`;
    return;
  }

  els.postsGrid.innerHTML = list
    .map((post, idx) => {
      const tagsText = (post.tags || []).map((t) => `#${escapeHtml(t)}`).join("  ");
      const draftHtml = !post.published ? `<span class="draft-badge">Draft</span>` : "";
      const thumbHtml = post.cover_image
        ? `<div class="list-row-thumb"><img src="${escapeHtml(post.cover_image)}" alt="${escapeHtml(post.title)}" loading="lazy" /></div>`
        : `<div class="list-row-excerpt">${escapeHtml(post.excerpt || "")}</div>`;
      return `
        <button type="button" class="list-row" data-slug="${escapeHtml(post.slug)}">
          <div class="list-row-left">
            <span class="mono-label">${pad2(idx + 1)}. &mdash; ${formatDate(post.created_at).toUpperCase()}${draftHtml}</span>
            <span class="list-row-title">${formatMixedSerif(post.title)}</span>
          </div>
          ${thumbHtml}
          <div class="list-row-right">
            <span class="mono-label">${tagsText || "#ESSAY"}</span>
            <span class="list-row-read">&bull; READ ARTICLE</span>
          </div>
        </button>
      `;
    })
    .join("");

  els.postsGrid.querySelectorAll(".list-row[data-slug]").forEach((row) => {
    row.addEventListener("click", () => openPost(row.dataset.slug));
  });
}

function setBrowseMode(mode) {
  state.viewMode = mode;
  els.modeSlider.classList.toggle("is-active", mode === "slider");
  els.modeList.classList.toggle("is-active", mode === "list");

  if (!state.currentPost) {
    els.sliderView.classList.toggle("hidden", mode !== "slider");
    els.listView.classList.toggle("hidden", mode !== "list");

    if (mode === "list" && window.gsap) {
      window.gsap.from(".list-row", {
        y: 16,
        opacity: 0,
        duration: 0.4,
        stagger: 0.04,
        ease: "power2.out",
        clearProps: "transform",
      });
    } else if (mode === "slider") {
      renderSlider(true);
    }
  }
}

function openPost(slug, pushState = true) {
  const post = state.posts.find((p) => p.slug === slug);
  if (!post) {
    showBrowse(false);
    return;
  }

  state.currentPost = post;
  if (pushState) {
    history.pushState({ slug }, "", `?post=${encodeURIComponent(slug)}`);
  }

  const idx = state.posts.findIndex((p) => p.slug === slug);
  els.postMeta.textContent = `${pad2(idx + 1)}. • ${formatDate(post.created_at)}${post.published ? "" : " • DRAFT"}`;
  els.postTitle.innerHTML = formatMixedSerif(post.title);
  els.postTags.innerHTML = (post.tags || [])
    .map((t) => `<span class="tag-badge">#${escapeHtml(t)}</span>`)
    .join("");
  const mediaHtml = renderMediaTag(post, true);
  if (mediaHtml) {
    els.postMedia.innerHTML = mediaHtml;
    els.postMedia.classList.remove("hidden");
  } else {
    els.postMedia.innerHTML = "";
    els.postMedia.classList.add("hidden");
  }
  els.postBody.innerHTML = renderMarkdown(post.content);

  // Update Info Drawer
  els.infoCounter.textContent = `${idx + 1} / ${state.posts.length}`;
  els.infoDate.textContent = formatDate(post.created_at).toUpperCase();
  els.infoTitle.innerHTML = formatMixedSerif(post.title);
  els.infoExcerpt.textContent = post.excerpt || "No excerpt provided.";
  els.infoTags.innerHTML = els.postTags.innerHTML;
  els.infoDrawer.classList.remove("is-open");

  const canEdit = Boolean(supabase && state.user && post.author_id === state.user.id);
  els.postAuthorActions.classList.toggle("hidden", !canEdit);

  els.sliderView.classList.add("hidden");
  els.listView.classList.add("hidden");
  els.postView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "instant" });

  if (window.gsap) {
    window.gsap.fromTo(
      els.postView,
      { clipPath: "inset(8% 4% 8% 4%)", opacity: 0.4 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        opacity: 1,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "clipPath",
      }
    );
  }
}

function showBrowse(pushState = true) {
  state.currentPost = null;
  els.infoDrawer.classList.remove("is-open");
  if (pushState) {
    history.pushState({}, "", window.location.pathname);
  }
  els.postView.classList.add("hidden");
  setBrowseMode(state.viewMode);
}

function openEditor(post = null) {
  els.editorError.classList.add("hidden");
  if (post) {
    els.editorHeading.textContent = "Edit Post";
    els.editPostId.value = post.id;
    els.editTitle.value = post.title;
    els.editSlug.value = post.slug;
    els.editExcerpt.value = post.excerpt || "";
    els.editTags.value = (post.tags || []).join(", ");
    els.editCoverImage.value = post.cover_image || "";
    els.editCoverVideo.value = post.cover_video || "";
    els.editContent.value = post.content || "";
    els.editPublished.checked = Boolean(post.published);
  } else {
    els.editorHeading.textContent = "New Post";
    els.editorForm.reset();
    els.editPostId.value = "";
    els.editPublished.checked = true;
  }
  els.editorDialog.showModal();
}

function bindEvents() {
  els.modeSlider.addEventListener("click", () => setBrowseMode("slider"));
  els.modeList.addEventListener("click", () => setBrowseMode("list"));

  els.sliderPrev.addEventListener("click", () => {
    if (!state.filteredPosts.length) return;
    state.sliderIndex = (state.sliderIndex - 1 + state.filteredPosts.length) % state.filteredPosts.length;
    renderSlider(true);
  });

  els.sliderNext.addEventListener("click", () => {
    if (!state.filteredPosts.length) return;
    state.sliderIndex = (state.sliderIndex + 1) % state.filteredPosts.length;
    renderSlider(true);
  });

  els.sliderCard.addEventListener("click", () => {
    const post = state.filteredPosts[state.sliderIndex];
    if (post) openPost(post.slug);
  });

  els.navSearch.addEventListener("click", () => {
    const isHidden = els.searchDrawer.classList.toggle("hidden");
    els.navSearch.classList.toggle("is-active", !isHidden);
    if (!isHidden) els.searchInput.focus();
  });

  els.searchClose.addEventListener("click", () => {
    els.searchDrawer.classList.add("hidden");
    els.navSearch.classList.remove("is-active");
  });

  els.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    applyFilters();
  });

  els.navPosts.addEventListener("click", () => showBrowse());
  els.backBtn.addEventListener("click", () => showBrowse());
  els.homeLink.addEventListener("click", (e) => {
    e.preventDefault();
    showBrowse();
  });

  els.readerPrevBtn.addEventListener("click", () => {
    if (!state.currentPost || !state.posts.length) return;
    const idx = state.posts.findIndex((p) => p.id === state.currentPost.id);
    const prev = state.posts[(idx - 1 + state.posts.length) % state.posts.length];
    if (prev) openPost(prev.slug);
  });

  els.readerNextBtn.addEventListener("click", () => {
    if (!state.currentPost || !state.posts.length) return;
    const idx = state.posts.findIndex((p) => p.id === state.currentPost.id);
    const next = state.posts[(idx + 1) % state.posts.length];
    if (next) openPost(next.slug);
  });

  els.infoDrawerBtn.addEventListener("click", () => {
    const isOpen = els.infoDrawer.classList.toggle("is-open");
    els.infoDrawer.setAttribute("aria-hidden", String(!isOpen));
  });

  els.infoCloseBtn.addEventListener("click", () => {
    els.infoDrawer.classList.remove("is-open");
    els.infoDrawer.setAttribute("aria-hidden", "true");
  });

  window.addEventListener("scroll", () => {
    if (els.postView.classList.contains("hidden")) return;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
    els.readerProgressBar.style.width = `${pct}%`;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      els.searchDrawer.classList.add("hidden");
      els.navSearch.classList.remove("is-active");
      els.infoDrawer.classList.remove("is-open");
      els.infoDrawer.setAttribute("aria-hidden", "true");
    } else if (!state.currentPost && state.viewMode === "slider") {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") els.sliderNext.click();
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") els.sliderPrev.click();
    }
  });

  window.addEventListener("popstate", () => {
    const slug = new URLSearchParams(window.location.search).get("post");
    if (slug) openPost(slug, false);
    else showBrowse(false);
  });

  document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.closeDialog)?.close();
    });
  });

  els.authBtn.addEventListener("click", async () => {
    if (!supabase) return;
    if (state.user) {
      await supabase.auth.signOut();
      return;
    }
    els.authError.classList.add("hidden");
    els.authForm.reset();
    els.authDialog.showModal();
  });

  els.authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!supabase) return;
    els.authError.classList.add("hidden");

    const { error } = await supabase.auth.signInWithPassword({
      email: els.authEmail.value.trim(),
      password: els.authPassword.value,
    });

    if (error) {
      els.authError.textContent = error.message;
      els.authError.classList.remove("hidden");
      return;
    }

    els.authDialog.close();
  });

  els.newPostBtn.addEventListener("click", () => openEditor(null));
  els.editPostBtn.addEventListener("click", () => {
    if (state.currentPost) openEditor(state.currentPost);
  });

  els.editTitle.addEventListener("input", () => {
    if (!els.editPostId.value) {
      els.editSlug.value = slugify(els.editTitle.value);
    }
  });

  els.editorForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!supabase || !state.user) return;
    els.editorError.classList.add("hidden");

    const payload = {
      title: els.editTitle.value.trim(),
      slug: slugify(els.editSlug.value || els.editTitle.value),
      excerpt: els.editExcerpt.value.trim(),
      tags: els.editTags.value
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      cover_image: els.editCoverImage.value.trim(),
      cover_video: els.editCoverVideo.value.trim(),
      content: els.editContent.value,
      published: els.editPublished.checked,
      author_id: state.user.id,
    };

    const postId = els.editPostId.value;
    const { error } = postId
      ? await supabase.from("posts").update(payload).eq("id", postId)
      : await supabase.from("posts").insert(payload);

    if (error) {
      els.editorError.textContent = error.message;
      els.editorError.classList.remove("hidden");
      return;
    }

    els.editorDialog.close();
    await fetchPosts();
    openPost(payload.slug);
  });

  els.deletePostBtn.addEventListener("click", async () => {
    if (!supabase || !state.currentPost) return;
    if (!confirm(`Delete "${state.currentPost.title}"?`)) return;

    const { error } = await supabase
      .from("posts")
      .delete()
      .eq("id", state.currentPost.id);

    if (error) {
      showStatus(`Delete failed: ${error.message}`);
      return;
    }

    await fetchPosts();
    showBrowse();
  });
}

async function init() {
  els.blogTitle.textContent = SUPABASE_CONFIG.blogTitle || "My Blog";
  els.blogSubtitle.textContent = (SUPABASE_CONFIG.blogSubtitle || "THOUGHTS, NOTES & ESSAYS").toUpperCase();
  document.title = els.blogTitle.textContent;

  initFrameRails();
  initShuffleText();
  startLiveTimecode();
  initTheme();
  bindEvents();
  runPreloaderSequence();

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    state.user = data.session?.user || null;

    supabase.auth.onAuthStateChange(async (_event, session) => {
      state.user = session?.user || null;
      updateAuthUI();
      await fetchPosts();
      if (state.currentPost) {
        openPost(state.currentPost.slug, false);
      }
    });
  }

  updateAuthUI();
  await fetchPosts();

  const initialSlug = new URLSearchParams(window.location.search).get("post");
  if (initialSlug) {
    openPost(initialSlug, false);
  }
}

init();
