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
  user: null,
  activeTag: null,
  searchQuery: "",
  currentPost: null,
};

const els = {
  blogTitle: document.getElementById("blog-title"),
  blogSubtitle: document.getElementById("blog-subtitle"),
  setupBanner: document.getElementById("setup-banner"),
  statusMessage: document.getElementById("status-message"),
  listView: document.getElementById("list-view"),
  postView: document.getElementById("post-view"),
  postsGrid: document.getElementById("posts-grid"),
  tagFilters: document.getElementById("tag-filters"),
  searchInput: document.getElementById("search-input"),
  postMeta: document.getElementById("post-meta"),
  postTitle: document.getElementById("post-title"),
  postTags: document.getElementById("post-tags"),
  postBody: document.getElementById("post-body"),
  postAuthorActions: document.getElementById("post-author-actions"),
  backBtn: document.getElementById("back-btn"),
  homeLink: document.getElementById("home-link"),
  themeToggle: document.getElementById("theme-toggle"),
  authBtn: document.getElementById("auth-btn"),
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

function initTheme() {
  const saved = localStorage.getItem("blog_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  els.themeToggle.textContent = saved === "dark" ? "Light" : "Dark";

  els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("blog_theme", next);
    els.themeToggle.textContent = next === "dark" ? "Light" : "Dark";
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
    els.authBtn.textContent = "Sign Out";
    els.newPostBtn.classList.remove("hidden");
  } else {
    els.authBtn.textContent = "Author Sign In";
    els.newPostBtn.classList.add("hidden");
  }
}

async function fetchPosts() {
  showStatus("");
  if (!supabase) {
    state.posts = DEMO_POSTS;
    els.setupBanner.classList.remove("hidden");
    renderTags();
    renderPosts();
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

  renderTags();
  renderPosts();
}

function renderTags() {
  const tagSet = new Set();
  state.posts.forEach((p) => (p.tags || []).forEach((t) => tagSet.add(t)));

  const tags = Array.from(tagSet).sort();
  els.tagFilters.innerHTML = "";

  if (!tags.length) return;

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = `tag-pill${state.activeTag === null ? " active" : ""}`;
  allBtn.textContent = "All";
  allBtn.addEventListener("click", () => {
    state.activeTag = null;
    renderTags();
    renderPosts();
  });
  els.tagFilters.appendChild(allBtn);

  tags.forEach((tag) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `tag-pill${state.activeTag === tag ? " active" : ""}`;
    btn.textContent = `#${tag}`;
    btn.addEventListener("click", () => {
      state.activeTag = state.activeTag === tag ? null : tag;
      renderTags();
      renderPosts();
    });
    els.tagFilters.appendChild(btn);
  });
}

function renderPosts() {
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = state.posts.filter((post) => {
    const matchesTag = !state.activeTag || (post.tags || []).includes(state.activeTag);
    const matchesQuery =
      !q ||
      post.title.toLowerCase().includes(q) ||
      (post.excerpt || "").toLowerCase().includes(q) ||
      (post.content || "").toLowerCase().includes(q);
    return matchesTag && matchesQuery;
  });

  if (!filtered.length) {
    els.postsGrid.innerHTML = `<p class="muted">No posts found.</p>`;
    return;
  }

  els.postsGrid.innerHTML = filtered
    .map((post) => {
      const tagsHtml = (post.tags || [])
        .map((t) => `<span class="tag-badge">#${escapeHtml(t)}</span>`)
        .join("");
      const draftHtml = !post.published ? `<span class="draft-badge">Draft</span>` : "";

      return `
        <article class="post-card">
          <div class="post-card-meta">
            <time datetime="${escapeHtml(post.created_at)}">${formatDate(post.created_at)}</time>
            ${draftHtml}
          </div>
          <h2 class="post-card-title">
            <a href="?post=${encodeURIComponent(post.slug)}" data-slug="${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a>
          </h2>
          <p class="post-card-excerpt">${escapeHtml(post.excerpt || "")}</p>
          <div class="post-tags">${tagsHtml}</div>
        </article>
      `;
    })
    .join("");

  els.postsGrid.querySelectorAll("a[data-slug]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      openPost(link.dataset.slug);
    });
  });
}

function openPost(slug, pushState = true) {
  const post = state.posts.find((p) => p.slug === slug);
  if (!post) {
    showList(false);
    return;
  }

  state.currentPost = post;
  if (pushState) {
    history.pushState({ slug }, "", `?post=${encodeURIComponent(slug)}`);
  }

  els.postMeta.textContent = `${formatDate(post.created_at)}${post.published ? "" : " • Draft"}`;
  els.postTitle.textContent = post.title;
  els.postTags.innerHTML = (post.tags || [])
    .map((t) => `<span class="tag-badge">#${escapeHtml(t)}</span>`)
    .join("");
  els.postBody.innerHTML = renderMarkdown(post.content);

  const canEdit = Boolean(supabase && state.user && post.author_id === state.user.id);
  els.postAuthorActions.classList.toggle("hidden", !canEdit);

  els.listView.classList.add("hidden");
  els.postView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showList(pushState = true) {
  state.currentPost = null;
  if (pushState) {
    history.pushState({}, "", window.location.pathname);
  }
  els.postView.classList.add("hidden");
  els.listView.classList.remove("hidden");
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
  els.searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderPosts();
  });

  els.backBtn.addEventListener("click", () => showList());
  els.homeLink.addEventListener("click", (e) => {
    e.preventDefault();
    showList();
  });

  window.addEventListener("popstate", () => {
    const slug = new URLSearchParams(window.location.search).get("post");
    if (slug) openPost(slug, false);
    else showList(false);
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
    showList();
  });
}

async function init() {
  els.blogTitle.textContent = SUPABASE_CONFIG.blogTitle || "My Blog";
  els.blogSubtitle.textContent = SUPABASE_CONFIG.blogSubtitle || "";
  document.title = els.blogTitle.textContent;

  initTheme();
  bindEvents();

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
