(() => {
  "use strict";

  const PASSCODE_KEY = "dahon-admin-passcode";
  const DRAFT_KEY = "dahon-admin-draft";
  const SETTINGS_KEY = "dahon-admin-github";
  const OFFICIAL_FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61587491836593";
  const IMAGE_LIMIT = 7 * 1024 * 1024;
  const CATEGORY_LABELS = {
    events: "Company Events",
    "behind-scenes": "Behind the Scenes",
    launches: "Product Launches"
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const loginScreen = $("#login-screen");
  const app = $("#admin-app");
  const loginForm = $("#login-form");
  const passcodeInput = $("#passcode");
  const loginStatus = $("#login-status");
  const globalStatus = $("#global-status");
  const loadWarning = $("#load-warning");
  const pendingUploads = new Map();
  const pendingUploadPreviews = new Map();
  let data;
  let activeItems = { updates: 0, media: 0, goods: 0, team: 0 };
  let isSetup = false;

  function setStatus(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("error", isError);
  }

  function safeText(value) {
    return value == null ? "" : String(value);
  }

  function slugify(value) {
    return safeText(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 55) || "image";
  }

  function newId(title, collection) {
    const root = slugify(title) || collection.slice(0, -1);
    let id = root;
    let count = 2;
    const entries = collection === "media" ? data.media.videos : data[collection];
    while (entries.some((entry) => entry.id === id)) id = `${root}-${count++}`;
    return id;
  }

  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      setStatus(globalStatus, "Draft saved in this browser.");
    } catch (error) {
      setStatus(globalStatus, `Could not save your local draft: ${error.message}`, true);
    }
  }

  async function loadData() {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        data = JSON.parse(savedDraft);
        setStatus(globalStatus, "Loaded your saved browser draft.");
      } else {
        const response = await fetch(`./data.json?t=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`data.json returned HTTP ${response.status}.`);
        data = await response.json();
      }
      if (!data.brand || !data.hero || !data.media || !data.about || !Array.isArray(data.updates) || !Array.isArray(data.goods)) {
        throw new Error("data.json is missing expected content sections.");
      }
      data.brand.facebookUrl = OFFICIAL_FACEBOOK_URL;
      data.brand.openGraphUrl = OFFICIAL_FACEBOOK_URL;
      if (!data.team) data.team = {};
      if (!Array.isArray(data.team.members)) {
        if (Array.isArray(data.about.team)) data.team.members = data.about.team;
        else throw new Error("data.json is missing team members.");
      }
      if (typeof data.team.introduction !== "string") {
        data.team.introduction = safeText(data.about.teamIntroduction);
      }
      delete data.about.team;
      delete data.about.teamIntroduction;
    } catch (error) {
      data = null;
      loadWarning.hidden = false;
      loadWarning.textContent = `Could not load data.json. Open this site through a local web server (not a file:// URL), or restore data.json and refresh. Details: ${error.message}`;
      setStatus(globalStatus, "Content has not loaded; editing is unavailable.", true);
    }
  }

  function el(tag, attrs = {}, text = "") {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === "className") node.className = value;
      else if (key === "dataset") Object.entries(value).forEach(([name, item]) => { node.dataset[name] = item; });
      else if (key in node && !["role", "aria-label", "aria-current", "aria-pressed"].includes(key)) node[key] = value;
      else node.setAttribute(key, value);
    });
    if (text) node.textContent = text;
    return node;
  }

  function imagePreviewSource(path) {
    return pendingUploadPreviews.get(path) || path;
  }

  function renderAdminBrandLogo(imagePath, logoMark) {
    document.querySelectorAll(".admin-brand-mark").forEach((mark) => {
      const renderFallback = () => {
        mark.replaceChildren(document.createTextNode(safeText(logoMark) || "g"), el("span", {}, "."));
      };
      const path = safeText(imagePath).trim();
      if (!path) {
        renderFallback();
        return;
      }
      const image = el("img", { alt: "" });
      image.addEventListener("error", renderFallback, { once: true });
      mark.replaceChildren(image);
      image.src = imagePreviewSource(path);
    });
  }

  function makeField(labelText, name, value, options = {}) {
    const wrapper = el("div", { className: `field${options.wide ? " wide" : ""}` });
    const id = `field-${name.replace(/[^a-z0-9-]/gi, "-")}`;
    const label = el("label", { htmlFor: id }, labelText);
    let control;
    if (options.type === "select") {
      control = el("select", { id, name });
      options.options.forEach(([optionValue, optionLabel]) => {
        const option = el("option", { value: optionValue }, optionLabel);
        control.append(option);
      });
      control.value = safeText(value);
    } else if (options.type === "textarea") {
      control = el("textarea", { id, name, rows: options.rows || 3 });
      control.value = safeText(value);
      if (options.placeholder) control.placeholder = options.placeholder;
    } else {
      control = el("input", { id, name, type: options.type || "text" });
      control.value = safeText(value);
      if (options.required) control.required = true;
      if (options.placeholder) control.placeholder = options.placeholder;
      if (options.step) control.step = options.step;
    }
    wrapper.append(label, control);
    if (options.help) wrapper.append(el("small", {}, options.help));
    return { wrapper, control };
  }

  function makeImageField(label, name, value, initial = {}) {
    const wrapper = el("div", { className: "field wide" });
    const labelNode = el("label", { htmlFor: `field-${name}` }, label);
    const tools = el("div", { className: "image-tools" });
    const path = el("input", { id: `field-${name}`, name, type: "text", placeholder: "images/photo.jpg or https://…" });
    path.value = safeText(value);
    const upload = el("input", { type: "file", accept: "image/*", dataset: { uploadImage: name }, ariaLabel: `Upload ${label.toLowerCase()}` });
    const preview = el("img", { className: "image-preview", alt: initial.alt || "" });
    tools.append(path, upload);
    wrapper.append(labelNode, tools, preview, el("small", {}, "Paste an image path or URL, or choose a file to stage it in images/ for publishing."));
    path.addEventListener("input", () => {
      const imagePath = path.value.trim();
      preview.hidden = !imagePath;
      if (imagePath) preview.src = imagePreviewSource(imagePath);
      else preview.removeAttribute("src");
      if (typeof initial.onPathChange === "function") initial.onPathChange(imagePath);
    });
    preview.addEventListener("load", () => { preview.hidden = false; });
    preview.addEventListener("error", () => { preview.hidden = true; });
    path.dispatchEvent(new Event("input"));
    return { wrapper, path, preview };
  }

  function makeFormCard(title, fields, onSave, onDelete) {
    const card = el("form", { className: "editor-card" });
    card.addEventListener("submit", (event) => {
      event.preventDefault();
      onSave(new FormData(card));
    });
    card.append(el("h4", {}, title));
    const grid = el("div", { className: "form-grid" });
    fields.forEach((field) => grid.append(field.wrapper || field));
    card.append(grid);
    const actions = el("div", { className: "form-actions" });
    actions.append(el("button", { className: "admin-button primary", type: "submit" }, "Save changes"));
    if (onDelete) {
      const remove = el("button", { className: "admin-button danger", type: "button" }, "Delete");
      remove.addEventListener("click", onDelete);
      actions.append(remove);
    }
    card.append(actions);
    return card;
  }

  function renderBrandForm() {
    const container = $("#brand-form");
    const companyContainer = $("#company-values-form");
    container.replaceChildren();
    companyContainer.replaceChildren();
    const brand = data.brand;
    const hero = data.hero;
    const about = data.about;
    const team = data.team;
    renderAdminBrandLogo(brand.logoImage, brand.logoMark);
    const logoMarkField = makeField("Logo letter", "brand.logoMark", brand.logoMark);
    const logoImageField = makeImageField("Brand logo image", "brand.logoImage", brand.logoImage, {
      alt: `${brand.name} logo`,
      onPathChange: (path) => renderAdminBrandLogo(path, logoMarkField.control.value)
    });
    logoMarkField.control.addEventListener("input", () => {
      if (!logoImageField.path.value.trim()) renderAdminBrandLogo("", logoMarkField.control.value);
    });
    const fields = [
      makeField("Business name", "brand.name", brand.name),
      logoMarkField,
      logoImageField,
      makeField("Short tagline", "brand.tagline", brand.tagline),
      makeField("Browser page title", "brand.browserTitle", brand.browserTitle, { wide: true }),
      makeField("Meta description", "brand.description", brand.description, { type: "textarea", wide: true }),
      makeField("Hero eyebrow", "hero.eyebrow", hero.eyebrow, { wide: true }),
      makeField("Hero title lines (one per line)", "hero.titleLines", (hero.titleLines || []).join("\n"), { type: "textarea" }),
      makeField("Highlighted title phrase", "hero.titleEmphasis", hero.titleEmphasis),
      makeField("Hero description", "hero.description", hero.description, { type: "textarea", wide: true }),
      makeField("Featured story label", "hero.featuredStoryLabel", hero.featuredStoryLabel),
      makeField("Featured date label", "hero.featuredDate", hero.featuredDate),
      makeField("Featured date (YYYY-MM-DD)", "hero.featuredDateTime", hero.featuredDateTime),
      makeField("Featured story ID", "hero.featuredStoryId", hero.featuredStoryId, { help: "Must match a story ID in the Company Updates tab." }),
      makeField("Story button label", "hero.storyButton", hero.storyButton),
      makeField("Goods button label", "hero.goodsButton", hero.goodsButton),
      makeField("Small note", "hero.note", hero.note),
      makeField("Image caption", "hero.caption", hero.caption),
      makeField("Image alt text", "hero.imageAlt", hero.imageAlt),
      makeField("Top sticker text", "hero.stickerTop", hero.stickerTop),
      makeField("Sticker message", "hero.stickerText", hero.stickerText)
    ];
    const image = makeImageField("Hero image", "hero.image", hero.image, { alt: hero.imageAlt });
    fields.push(image);
    fields.push(makeField("Image fallback URL", "hero.imageFallback", hero.imageFallback, { wide: true }));
    container.append(makeFormCard("Business & homepage", fields, (form) => {
      brand.name = form.get("brand.name").trim();
      brand.logoMark = form.get("brand.logoMark").trim();
      brand.logoImage = form.get("brand.logoImage").trim();
      brand.tagline = form.get("brand.tagline").trim();
      brand.browserTitle = form.get("brand.browserTitle").trim();
      brand.description = form.get("brand.description").trim();
      hero.eyebrow = form.get("hero.eyebrow").trim();
      hero.titleLines = form.get("hero.titleLines").split("\n").map((line) => line.trim()).filter(Boolean);
      hero.titleEmphasis = form.get("hero.titleEmphasis").trim();
      hero.description = form.get("hero.description").trim();
      ["featuredStoryLabel", "featuredDate", "featuredDateTime", "featuredStoryId", "storyButton", "goodsButton", "note", "image", "imageFallback", "imageAlt", "caption", "stickerTop", "stickerText"].forEach((key) => {
        hero[key] = form.get(`hero.${key}`).trim();
      });
      saveDraft();
      renderBrandForm();
    }));
    const companyFields = [
      makeField("Introduction", "about.introduction", about.introduction, { type: "textarea", wide: true, rows: 5 }),
      makeField("About us", "about.story", about.story, { type: "textarea", wide: true, rows: 5 }),
      makeField("Mission title", "about.missionTitle", about.missionTitle, { wide: true }),
      makeField("Mission text", "about.missionText", about.missionText, { type: "textarea", wide: true, rows: 4 }),
      makeField("Vision title", "about.visionTitle", about.visionTitle, { wide: true }),
      makeField("Vision text", "about.visionText", about.visionText, { type: "textarea", wide: true, rows: 4 }),
      makeField("Why choose The Good Leaf Company?", "about.whyChoose", about.whyChoose, { type: "textarea", wide: true, rows: 4 }),
      makeField("Team introduction", "team.introduction", team.introduction, { type: "textarea", wide: true, rows: 3 })
    ];
    companyContainer.append(makeFormCard("Company information", companyFields, (form) => {
      ["introduction", "story", "missionTitle", "missionText", "visionTitle", "visionText", "whyChoose"].forEach((key) => {
        about[key] = form.get(`about.${key}`).trim();
      });
      team.introduction = form.get("team.introduction").trim();
      saveDraft();
      renderBrandForm();
    }));
  }

  function renderTeamChartEditor() {
    const container = $("#team-chart-editor");
    const imageField = makeImageField(
      "Organizational chart image",
      "orgChartImage",
      data.team.orgChartImage,
      { alt: data.team.orgChartImageAlt || "The Good Leaf Company organizational chart" }
    );
    const card = makeFormCard("Public organizational chart", [imageField], (form) => {
      const imagePath = form.get("orgChartImage").trim();
      if (!imagePath) {
        setStatus(globalStatus, "Add an organizational chart image path or choose an image file.", true);
        return;
      }
      data.team.orgChartImage = imagePath;
      saveDraft();
      renderTeamChartEditor();
    });
    container.replaceChildren(card);
  }

  function renderTeamEditor() {
    const container = $("#team-editor");
    const members = data.team.members;
    container.replaceChildren();
    const layout = el("div", { className: "editor-layout" });
    const list = el("div", { className: "item-list", ariaLabel: "Team member list" });
    members.forEach((member, index) => {
      const choice = el("button", { className: "item-choice", type: "button", ariaCurrent: String(index === activeItems.team) });
      choice.append(el("strong", {}, member.name || "(Unnamed member)"));
      choice.append(el("span", {}, member.role || "No role"));
      choice.addEventListener("click", () => {
        activeItems.team = index;
        renderTeamEditor();
      });
      list.append(choice);
    });
    if (!members.length) list.append(el("div", { className: "notice" }, "No team members yet. Add the production lead first."));

    const editIndex = activeItems.team == null || !members[activeItems.team] ? null : activeItems.team;
    const member = editIndex == null ? {} : members[editIndex];
    const fields = [
      makeField("Member name", "name", member.name, { required: true }),
      makeField("Role", "role", member.role, { required: true }),
      makeImageField("Optional member photo", "photo", member.photo, { alt: member.name })
    ];
    const card = makeFormCard(editIndex == null ? "New team member" : `Edit ${member.name}`, fields, (form) => {
      const name = form.get("name").trim();
      const role = form.get("role").trim();
      if (!name || !role) {
        setStatus(globalStatus, "Enter both a member name and role.", true);
        return;
      }
      const updated = { name, role, photo: form.get("photo").trim(), isLead: editIndex === 0 };
      if (editIndex == null) {
        members.push(updated);
        activeItems.team = members.length - 1;
      } else {
        Object.assign(members[editIndex], updated);
      }
      members.forEach((entry, index) => { entry.isLead = index === 0; });
      saveDraft();
      renderTeamEditor();
    }, editIndex == null ? null : () => {
      if (!window.confirm(`Delete “${member.name}” from the organizational chart?`)) return;
      members.splice(editIndex, 1);
      members.forEach((entry, index) => { entry.isLead = index === 0; });
      activeItems.team = members.length ? Math.min(editIndex, members.length - 1) : null;
      saveDraft();
      renderTeamEditor();
    });
    layout.append(list, card);
    container.append(layout);
  }

  function mountItemEditor(kind, collection, containerSelector, editorTitle, makeFields, transformSave, labelOf) {
    const container = $(containerSelector);
    container.replaceChildren();
    const entries = collection === "media" ? data.media.videos : data[collection];
    const layout = el("div", { className: "editor-layout" });
    const list = el("div", { className: "item-list", ariaLabel: `${editorTitle} list` });
    const selected = activeItems[kind];
    entries.forEach((entry, index) => {
      const choice = el("button", { className: "item-choice", type: "button", ariaCurrent: String(index === selected) });
      choice.append(el("strong", {}, labelOf(entry) || "(Untitled)"));
      choice.append(el("span", {}, entry.id || "No ID"));
      choice.addEventListener("click", () => {
        activeItems[kind] = index;
        mountItemEditor(kind, collection, containerSelector, editorTitle, makeFields, transformSave, labelOf);
      });
      list.append(choice);
    });
    if (!entries.length) list.append(el("div", { className: "notice" }, `No ${editorTitle.toLowerCase()} yet. Use the add button to create one.`));
    const editIndex = selected == null || !entries[selected] ? null : selected;
    const entry = editIndex == null ? null : entries[editIndex];
    const formFields = makeFields(entry || {});
    const singularTitle = { Stories: "Story", Videos: "Video", Products: "Product" }[editorTitle] || editorTitle;
    const card = makeFormCard(entry ? `Edit ${singularTitle}` : `New ${singularTitle}`, formFields, (form) => {
      try {
        const updated = transformSave(form, entry || {});
        if (editIndex == null) {
          updated.id = updated.id || newId(updated.title || updated.name, collection);
          if (entries.some((existing) => existing.id === updated.id)) throw new Error("That ID is already in use. Choose a unique ID.");
          entries.push(updated);
          activeItems[kind] = entries.length - 1;
          if (collection === "media" && !data.media.featuredId) data.media.featuredId = updated.id;
        } else {
          const oldId = entry.id;
          if (!updated.id) updated.id = oldId || newId(updated.title || updated.name, collection);
          if (entries.some((existing, index) => index !== editIndex && existing.id === updated.id)) throw new Error("That ID is already in use. Choose a unique ID.");
          Object.assign(entry, updated);
          if (collection === "updates" && data.hero.featuredStoryId === oldId) data.hero.featuredStoryId = updated.id;
          if (collection === "media" && data.media.featuredId === oldId) data.media.featuredId = updated.id;
        }
        saveDraft();
        mountItemEditor(kind, collection, containerSelector, editorTitle, makeFields, transformSave, labelOf);
      } catch (error) {
        setStatus(globalStatus, error.message, true);
      }
    }, entry ? () => {
      if (collection === "updates" && entries.length < 2) {
        setStatus(globalStatus, "Keep at least one story so the homepage can feature it.", true);
        return;
      }
      if (collection === "media" && data.media.featuredId === entry.id && entries.length < 2) {
        setStatus(globalStatus, "Keep at least one video in the media list.", true);
        return;
      }
      if (!window.confirm(`Delete “${labelOf(entry)}”?`)) return;
      entries.splice(editIndex, 1);
      if (collection === "updates" && data.hero.featuredStoryId === entry.id) data.hero.featuredStoryId = entries[0].id;
      if (collection === "media" && data.media.featuredId === entry.id) data.media.featuredId = entries[0].id;
      activeItems[kind] = entries.length ? Math.min(editIndex, entries.length - 1) : null;
      saveDraft();
      mountItemEditor(kind, collection, containerSelector, editorTitle, makeFields, transformSave, labelOf);
    } : null);
    layout.append(list, card);
    container.append(layout);
    return { entries, entry, editIndex, card };
  }

  function storyFields(story) {
    const categoryField = makeField("Category", "category", story.category || "events", { type: "select", options: Object.entries(CATEGORY_LABELS).map(([key, label]) => [key, label]) });
    const fields = [
      makeField("Story title", "title", story.title, { wide: true, required: true }),
      categoryField,
      makeField("Date label", "date", story.date, { required: true }),
      makeField("Date (YYYY-MM-DD)", "dateTime", story.dateTime),
      makeField("Short excerpt", "excerpt", story.excerpt, { type: "textarea", wide: true }),
      makeField("Story paragraphs (one paragraph per line)", "copy", (story.copy || []).join("\n\n"), { type: "textarea", wide: true, rows: 7 }),
      makeField("Optional video URL", "videoUrl", story.videoUrl, { wide: true }),
      makeField("Image description (alt text)", "imageAlt", story.imageAlt, { wide: true }),
      makeField("Image fallback URL", "imageFallback", story.imageFallback, { wide: true }),
      makeField("Accessible story label", "ariaLabel", story.ariaLabel, { wide: true })
    ];
    fields.unshift(makeField("Story ID", "id", story.id || "", { help: "Used internally for links; keep it short and unique." }));
    fields.push(makeImageField("Story image", "image", story.image, { alt: story.imageAlt }));
    return fields;
  }

  function renderUpdates() {
    mountItemEditor("updates", "updates", "#updates-editor", "Stories", storyFields, (form, story) => {
      const category = form.get("category");
      const title = form.get("title").trim();
      const date = form.get("date").trim();
      const updated = {
        id: form.get("id").trim() || story.id,
        title,
        category,
        categoryLabel: CATEGORY_LABELS[category] || category,
        date,
        dateTime: form.get("dateTime").trim(),
        excerpt: form.get("excerpt").trim(),
        copy: form.get("copy").split(/\n\s*\n|\r?\n/).map((text) => text.trim()).filter(Boolean),
        videoUrl: form.get("videoUrl").trim(),
        image: form.get("image").trim(),
        imageFallback: form.get("imageFallback").trim(),
        imageAlt: form.get("imageAlt").trim(),
        ariaLabel: form.get("ariaLabel").trim() || `Read ${title}`
      };
      return updated;
    }, (story) => story.title);
  }

  function normalizeVideoSource(rawUrl = "") {
    const trimmed = rawUrl.trim();
    if (!trimmed) return { kind: "none", src: "" };
    if (/\.(mp3|m4a|aac|wav|oga)(\?|#|$)/i.test(trimmed)) return { kind: "audio", src: trimmed };
    if (/\.(mp4|webm|ogv|ogg|mov)(\?|#|$)/i.test(trimmed)) return { kind: "video", src: trimmed };
    if (/youtube\.com\/embed\/|facebook\.com\/plugins\/video\.php/i.test(trimmed)) return { kind: "iframe", src: trimmed };
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      if (host === "youtu.be") {
        const id = parsed.pathname.split("/").filter(Boolean)[0];
        if (id) return { kind: "iframe", src: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
      }
      if (["youtube.com", "m.youtube.com"].includes(host)) {
        let id = parsed.searchParams.get("v");
        if (!id) {
          const parts = parsed.pathname.split("/").filter(Boolean);
          if (["shorts", "embed", "live"].includes(parts[0]) && parts[1]) id = parts[1];
        }
        if (id) return { kind: "iframe", src: `https://www.youtube.com/embed/${encodeURIComponent(id)}` };
      }
      if (host === "drive.google.com" && parsed.protocol === "https:") {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (parts[0] === "file" && parts[1] === "d" && parts[2] && ["view", "preview"].includes(parts[3])) {
          return { kind: "iframe", src: `https://drive.google.com/file/d/${encodeURIComponent(parts[2])}/preview` };
        }
      }
      if (["facebook.com", "m.facebook.com", "fb.watch"].includes(host)) {
        return { kind: "iframe", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(trimmed)}&show_text=false&width=560` };
      }
    } catch (_) {
      return { kind: "fallback", src: "" };
    }
    return { kind: "fallback", src: "" };
  }

  function renderVideoPreview(input, preview, titleField) {
    preview.replaceChildren();
    const info = normalizeVideoSource(input.value);
    if (info.kind === "video") {
      const video = el("video", { controls: true, playsInline: true, preload: "metadata" });
      video.src = info.src;
      preview.append(video);
    } else if (info.kind === "audio") {
      const audio = el("audio", { controls: true, preload: "metadata" });
      audio.src = info.src;
      preview.append(audio);
    } else if (info.kind === "iframe") {
      const frame = el("iframe", { title: titleField.value || "Video preview", loading: "lazy", allowFullscreen: true, referrerPolicy: "strict-origin-when-cross-origin" });
      frame.src = info.src;
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      preview.append(frame);
    } else {
      preview.append(el("div", { className: "embed-empty" }, info.kind === "fallback"
        ? "This link cannot be embedded here. It will still be saved; try YouTube, Facebook, Google Drive /view or /preview, MP4, or audio links."
        : "Paste a YouTube, Facebook, Google Drive /view or /preview, MP4, or audio link to preview it."));
    }
  }

  function videoFields(video) {
    const fields = [
      makeField("Video title", "title", video.title, { wide: true, required: true }),
      makeField("Headline (optional)", "headline", video.headline),
      makeField("Type / category", "type", video.type),
      makeField("Duration or caption", "duration", video.duration),
      makeField("Accessible play label", "ariaLabel", video.ariaLabel),
      makeField("Image alt text", "imageAlt", video.imageAlt, { wide: true }),
      makeField("Cover image fallback URL", "imageFallback", video.imageFallback, { wide: true }),
      makeField("Video/audio URL (YouTube, Facebook, Google Drive /view or /preview, MP4, or audio file)", "videoUrl", video.videoUrl, { wide: true })
    ];
    fields.unshift(makeField("Video ID", "id", video.id || "", { help: "Keep it short and unique." }));
    fields.push(makeImageField("Cover image", "image", video.image, { alt: video.imageAlt }));
    const featuredWrap = el("div", { className: "field wide" });
    const featured = el("label", { className: "check-field" });
    const check = el("input", { type: "checkbox", name: "isFeatured", checked: data.media.featuredId === video.id });
    featured.append(check, document.createTextNode(" Feature this video on the homepage"));
    featuredWrap.append(featured);
    fields.push(featuredWrap);
    const previewWrap = el("div", { className: "field wide" });
    previewWrap.append(el("label", {}, "Live video/audio preview"));
    const preview = el("div", { className: "embed-preview" });
    const input = fields.find((field) => field.control && field.control.name === "videoUrl").control;
    const titleInput = fields.find((field) => field.control && field.control.name === "title").control;
    input.addEventListener("input", () => renderVideoPreview(input, preview, titleInput));
    titleInput.addEventListener("input", () => renderVideoPreview(input, preview, titleInput));
    renderVideoPreview(input, preview, titleInput);
    previewWrap.append(preview);
    fields.push(previewWrap);
    return fields;
  }

  function renderMedia() {
    const editor = mountItemEditor("media", "media", "#media-editor", "Videos", videoFields, (form, video) => {
      const title = form.get("title").trim();
      const updated = {
        id: form.get("id").trim() || video.id,
        title,
        headline: form.get("headline").trim(),
        type: form.get("type").trim(),
        duration: form.get("duration").trim(),
        ariaLabel: form.get("ariaLabel").trim() || `Play ${title}`,
        image: form.get("image").trim(),
        imageFallback: form.get("imageFallback").trim(),
        imageAlt: form.get("imageAlt").trim(),
        videoUrl: form.get("videoUrl").trim()
      };
      if (form.get("isFeatured")) data.media.featuredId = updated.id;
      return updated;
    }, (video) => video.title);
    const settings = el("div", { className: "settings-card" });
    settings.append(el("h4", {}, "Featured video section"));
    const fields = [
      makeField("Section eyebrow", "eyebrow", data.media.eyebrow),
      makeField("Section title", "title", data.media.title),
      makeField("Section title prefix", "titlePrefix", data.media.titlePrefix),
      makeField("Section title emphasis", "titleEmphasis", data.media.titleEmphasis),
      makeField("Section description", "description", data.media.description, { type: "textarea", wide: true }),
      makeField("Featured eyebrow", "featuredEyebrow", data.media.featuredEyebrow),
      makeField("Featured headline", "featuredHeadline", data.media.featuredHeadline),
      makeField("Featured description", "featuredDescription", data.media.featuredDescription, { type: "textarea", wide: true })
    ];
    const form = el("form");
    const grid = el("div", { className: "form-grid" });
    fields.forEach((field) => grid.append(field.wrapper));
    form.append(grid);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      ["eyebrow", "title", "titlePrefix", "titleEmphasis", "description", "featuredEyebrow", "featuredHeadline", "featuredDescription"].forEach((key) => {
        data.media[key] = new FormData(form).get(key).trim();
      });
      saveDraft();
      renderMedia();
    });
    form.append(el("div", { className: "form-actions" }, ""));
    const saveButton = el("button", { className: "admin-button primary", type: "submit" }, "Save featured section");
    form.lastChild.append(saveButton);
    settings.append(form);
    $("#media-editor").append(settings);
    if (!editor.entries.length) {
      data.media.featuredId = "";
    }
  }

  function goodsFields(product) {
    const fields = [
      makeField("Product name", "name", product.name, { wide: true, required: true }),
      makeField("Category", "category", product.category || "ice-cream", { type: "select", options: [["ice-cream", "Ice cream"], ["other-goods", "Other goods"]] }),
      makeField("Price", "price", product.price, { required: true }),
      makeField("Card display price", "priceValue", product.priceValue),
      makeField("Badge (optional)", "badge", product.badge),
      makeField("Description", "description", product.description, { type: "textarea", wide: true }),
      makeField("Ingredients", "ingredients", product.ingredients, { type: "textarea", wide: true }),
      makeField("Storage instructions", "storage", product.storage, { wide: true }),
      makeField("Short card excerpt", "excerpt", product.excerpt, { type: "textarea", wide: true }),
      makeField("Image alt text", "imageAlt", product.imageAlt, { wide: true }),
      makeField("Image fallback URL", "imageFallback", product.imageFallback, { wide: true })
    ];
    fields.push(makeImageField("Product image", "image", product.image, { alt: product.imageAlt }));
    fields.push(makeImageField("Second product photo (optional)", "secondImage", product.secondImage, { alt: product.secondImageAlt || product.imageAlt }));
    return fields;
  }

  function renderGoods() {
    mountItemEditor("goods", "goods", "#goods-editor", "Products", goodsFields, (form, product) => {
      const name = form.get("name").trim();
      const price = form.get("price").trim();
      return {
        name,
        category: form.get("category"),
        price,
        priceValue: form.get("priceValue").trim() || price,
        priceUnit: "",
        badge: form.get("badge").trim(),
        description: form.get("description").trim(),
        ingredients: form.get("ingredients").trim(),
        storage: form.get("storage").trim(),
        excerpt: form.get("excerpt").trim(),
        image: form.get("image").trim(),
        secondImage: form.get("secondImage").trim(),
        imageFallback: form.get("imageFallback").trim(),
        imageAlt: form.get("imageAlt").trim(),
        secondImageAlt: product.secondImageAlt || "",
        badgeClass: product.badgeClass || "",
        imageClass: product.imageClass || ""
      };
    }, (product) => product.name);
  }

  function renderContactForm() {
    const container = $("#contact-form");
    container.replaceChildren();
    const facebookField = makeField(
      "Official Facebook page URL",
      "facebookUrl",
      OFFICIAL_FACEBOOK_URL,
      { type: "url", wide: true, help: "The public site uses the official GOOD LEAF Company page for all Facebook buttons." }
    );
    facebookField.control.readOnly = true;
    const fields = [
      facebookField,
      makeField("Phone number", "phone", data.brand.contact.phone),
      makeField("Phone display format", "phoneDisplay", data.brand.contact.phoneDisplay),
      makeField("Phone link (tel:...)", "phoneUrl", data.brand.contact.phoneUrl),
      makeField("Contact note", "contactNote", data.brand.contact.note, { wide: true }),
      makeField("Address", "address", data.brand.location.address, { wide: true }),
      makeField("Location / area", "area", data.brand.location.area),
      makeField("Pickup & meetup location", "pickupMeetup", data.brand.location.pickupMeetup, { wide: true }),
      makeField("Location title", "locationTitle", data.brand.location.title),
      makeField("Map URL", "directionsUrl", data.brand.location.directionsUrl, { type: "url", wide: true }),
      makeField("Hours (one day/time per line, separated by |)", "days", (data.brand.hours.days || []).map((item) => `${item.day} | ${item.time}`).join("\n"), { type: "textarea", wide: true, help: "Example: Tue – Sun | 10:00 am – 6:00 pm" }),
      makeField("Hours title", "hoursTitle", data.brand.hours.title),
      makeField("Hours note", "hoursNote", data.brand.hours.note, { wide: true })
    ];
    const form = el("form", { className: "editor-card" });
    form.append(el("h4", {}, "Contact details & links"));
    const grid = el("div", { className: "form-grid" });
    fields.forEach((field) => grid.append(field.wrapper));
    form.append(grid);
    const actions = el("div", { className: "form-actions" });
    actions.append(el("button", { className: "admin-button primary", type: "submit" }, "Save contact details"));
    form.append(actions);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const values = new FormData(form);
      data.brand.facebookUrl = OFFICIAL_FACEBOOK_URL;
      data.brand.openGraphUrl = OFFICIAL_FACEBOOK_URL;
      data.brand.contact.phone = values.get("phone").trim();
      data.brand.contact.phoneDisplay = values.get("phoneDisplay").trim();
      data.brand.contact.phoneUrl = values.get("phoneUrl").trim();
      data.brand.contact.note = values.get("contactNote").trim();
      data.brand.location.address = values.get("address").trim();
      data.brand.location.area = values.get("area").trim();
      data.brand.location.pickupMeetup = values.get("pickupMeetup").trim();
      data.brand.location.title = values.get("locationTitle").trim();
      data.brand.location.directionsUrl = values.get("directionsUrl").trim();
      data.brand.hours.days = values.get("days").split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
        const separator = line.indexOf("|");
        return separator === -1
          ? { day: line, time: "" }
          : { day: line.slice(0, separator).trim(), time: line.slice(separator + 1).trim() };
      });
      data.brand.hours.title = values.get("hoursTitle").trim();
      data.brand.hours.note = values.get("hoursNote").trim();
      saveDraft();
    });
    container.append(form);
  }

  function renderAllEditors() {
    renderBrandForm();
    renderTeamChartEditor();
    renderTeamEditor();
    renderUpdates();
    renderMedia();
    renderGoods();
    renderContactForm();
  }

  async function showEditor() {
    const submitButton = $("#login-submit");
    submitButton.disabled = true;
    setStatus(loginStatus, "Loading website content…");
    loadWarning.hidden = true;
    try {
      await loadData();
      loginScreen.hidden = true;
      app.hidden = false;
      if (data) {
        app.querySelectorAll("button, input, textarea, select").forEach((control) => { control.disabled = false; });
        renderAllEditors();
      }
      restoreGithubSettings();
    } finally {
      submitButton.disabled = false;
    }
  }

  function showGate() {
    const hasPasscode = Boolean(localStorage.getItem(PASSCODE_KEY));
    isSetup = !hasPasscode;
    $("#login-title").textContent = isSetup ? "Set your editor passcode" : "Welcome back";
    $("#login-description").textContent = isSetup
      ? "Create a passcode for this browser. It is stored locally and only discourages casual access; it does not secure the editor against someone using this browser."
      : "Enter your local editor passcode to continue. This browser-only passcode is a casual access gate, not account security.";
    $("#login-submit").textContent = isSetup ? "Create passcode" : "Unlock editor";
    passcodeInput.autocomplete = isSetup ? "new-password" : "current-password";
    app.hidden = true;
    loginScreen.hidden = false;
    passcodeInput.value = "";
    setStatus(loginStatus, "");
  }

  function restoreGithubSettings() {
    try {
      const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      $("#github-owner").value = settings.owner || "DastynKaizen";
      $("#github-repo").value = settings.repo || "malunggay-showcase";
      $("#github-branch").value = settings.branch || "main";
      $("#github-token").value = settings.token || "";
    } catch (error) {
      setStatus($("#publish-status"), `Could not read saved GitHub settings: ${error.message}`, true);
    }
  }

  function saveGithubSettings() {
    const settings = {
      owner: $("#github-owner").value.trim(),
      repo: $("#github-repo").value.trim(),
      branch: $("#github-branch").value.trim(),
      token: $("#github-token").value.trim()
    };
    if (!settings.owner || !settings.repo || !settings.branch) throw new Error("Owner, repository, and branch are required.");
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return settings;
  }

  function downloadData() {
    if (!data) {
      setStatus(globalStatus, "Load data.json before downloading a backup.", true);
      return;
    }
    const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = el("a", { href: url, download: "data.json" });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus(globalStatus, "Downloaded data.json backup.");
  }

  function encodeUtf8(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return btoa(binary);
  }

  async function getGithubFileSha(apiBase, path, branch, token) {
    const response = await fetch(`${apiBase}/contents/${path}?ref=${encodeURIComponent(branch)}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Could not check ${path} (HTTP ${response.status}): ${detail.slice(0, 400)}`);
    }
    return (await response.json()).sha;
  }

  async function putGithubFile(apiBase, path, content, message, branch, token) {
    const sha = await getGithubFileSha(apiBase, path, branch, token);
    const response = await fetch(`${apiBase}/contents/${path}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message, content, branch, ...(sha ? { sha } : {}) })
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`GitHub could not publish ${path} (HTTP ${response.status}): ${detail.slice(0, 500)}`);
    }
  }

  function imagePathsInData() {
    const found = new Set();
    function visit(value) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach(visit);
        return;
      }
      Object.entries(value).forEach(([key, child]) => {
        const normalizedKey = key.toLowerCase();
        if ((normalizedKey.includes("image") || normalizedKey === "photo") && typeof child === "string" && child.startsWith("images/")) found.add(child);
        if (child && typeof child === "object") visit(child);
      });
    }
    visit(data);
    return found;
  }

  async function publishToGithub() {
    const button = $("#publish-github");
    const status = $("#publish-status");
    if (!data) {
      setStatus(status, "Load data.json before publishing.", true);
      return;
    }
    let settings;
    try {
      settings = saveGithubSettings();
    } catch (error) {
      setStatus(status, error.message, true);
      return;
    }
    if (!settings.token) {
      setStatus(status, "Enter a Personal Access Token first.", true);
      return;
    }
    if (!data.updates.some((story) => story.id === data.hero.featuredStoryId)) {
      setStatus(status, "The featured story ID must match a story in Company Updates before publishing.", true);
      return;
    }
    if (!data.media.videos.length || !data.media.videos.some((video) => video.id === data.media.featuredId)) {
      setStatus(status, "Add at least one video and select a featured video before publishing.", true);
      return;
    }
    if (data.goods.length === 0) {
      setStatus(status, "Add at least one product before publishing.", true);
      return;
    }
    button.disabled = true;
    try {
      const apiBase = `https://api.github.com/repos/${encodeURIComponent(settings.owner)}/${encodeURIComponent(settings.repo)}`;
      const branch = settings.branch;
      const imagePaths = imagePathsInData();
      const uploads = [...pendingUploads.entries()].filter(([path]) => imagePaths.has(path));
      for (let index = 0; index < uploads.length; index += 1) {
        const [path, content] = uploads[index];
        setStatus(status, `Publishing image ${index + 1} of ${uploads.length}: ${path}`);
        await putGithubFile(apiBase, path, content, `Add or update ${path}`, branch, settings.token);
      }
      setStatus(status, "Publishing data.json…");
      await putGithubFile(apiBase, "data.json", encodeUtf8(`${JSON.stringify(data, null, 2)}\n`), "Update website content", branch, settings.token);
      uploads.forEach(([path]) => pendingUploads.delete(path));
      setStatus(status, `Published successfully to ${settings.owner}/${settings.repo} on ${branch}.`);
    } catch (error) {
      setStatus(status, error.message, true);
    } finally {
      button.disabled = false;
    }
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const code = passcodeInput.value;
    if (code.length < 4) {
      setStatus(loginStatus, "Passcodes must have at least 4 characters.", true);
      return;
    }
    if (isSetup) {
      localStorage.setItem(PASSCODE_KEY, code);
      await showEditor();
      return;
    }
    if (code !== localStorage.getItem(PASSCODE_KEY)) {
      setStatus(loginStatus, "That passcode did not match.", true);
      passcodeInput.select();
      return;
    }
    await showEditor();
  });

  document.addEventListener("click", async (event) => {
    const shortcut = event.target.closest("[data-open-tab]");
    if (shortcut) {
      const targetTab = Array.from(document.querySelectorAll(".tab-button"))
        .find((button) => button.dataset.tab === shortcut.dataset.openTab);
      if (!targetTab) {
        setStatus(globalStatus, "That help section is unavailable.", true);
        return;
      }
      const targetPanel = document.getElementById(targetTab.getAttribute("aria-controls"));
      if (!targetPanel) {
        setStatus(globalStatus, "That help section is unavailable.", true);
        return;
      }
      targetTab.click();
      targetTab.focus();
      targetPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const tab = event.target.closest("[data-tab]");
    if (tab) {
      document.querySelectorAll(".tab-button").forEach((button) => button.setAttribute("aria-selected", String(button === tab)));
      document.querySelectorAll(".tab-panel").forEach((panel) => { panel.hidden = panel.id !== tab.getAttribute("aria-controls"); });
      return;
    }
    const add = event.target.closest("[data-add]");
    if (add && data) {
      const kind = add.dataset.add;
      if (kind === "updates") {
        activeItems.updates = data.updates.length;
        renderUpdates();
      } else if (kind === "media") {
        activeItems.media = data.media.videos.length;
        renderMedia();
      } else if (kind === "goods") {
        activeItems.goods = data.goods.length;
        renderGoods();
      } else if (kind === "team") {
        activeItems.team = data.team.members.length;
        renderTeamEditor();
      }
      return;
    }
  });

  document.addEventListener("change", async (event) => {
    const fileInput = event.target.closest("[data-upload-image]");
    if (!fileInput || !fileInput.files || !fileInput.files[0]) return;
    const file = fileInput.files[0];
    if (!file.type.startsWith("image/")) {
      setStatus(globalStatus, "Please choose an image file.", true);
      fileInput.value = "";
      return;
    }
    if (file.size > IMAGE_LIMIT) {
      setStatus(globalStatus, "Choose an image smaller than 7 MB for publishing through GitHub.", true);
      fileInput.value = "";
      return;
    }
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read the selected image."));
        reader.readAsDataURL(file);
      });
      const base64 = String(dataUrl).split(",")[1];
      const pathField = fileInput.closest(".field").querySelector(`input[name="${fileInput.dataset.uploadImage}"]`);
      const preview = fileInput.closest(".field").querySelector(".image-preview");
      const basename = file.name.replace(/\.[^.]+$/, "");
      const extension = file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `images/${slugify(basename)}-${Date.now()}.${extension}`;
      pendingUploads.set(path, base64);
      pendingUploadPreviews.set(path, URL.createObjectURL(file));
      pathField.value = path;
      pathField.dispatchEvent(new Event("input", { bubbles: true }));
      preview.hidden = false;
      setStatus(globalStatus, `Image staged as ${path}. Save the item, then publish to upload it.`);
    } catch (error) {
      setStatus(globalStatus, error.message, true);
    } finally {
      fileInput.value = "";
    }
  });

  $("#download-json").addEventListener("click", downloadData);
  $("#save-github-settings").addEventListener("click", () => {
    try {
      saveGithubSettings();
      setStatus($("#publish-status"), "GitHub settings saved in this browser.");
    } catch (error) {
      setStatus($("#publish-status"), error.message, true);
    }
  });
  $("#publish-github").addEventListener("click", publishToGithub);
  $("#lock-editor").addEventListener("click", showGate);
  $("#change-passcode").addEventListener("click", () => {
    const current = window.prompt("Enter your current editor passcode.");
    if (current === null) return;
    if (current !== localStorage.getItem(PASSCODE_KEY)) {
      setStatus(globalStatus, "Current passcode did not match.", true);
      return;
    }
    const next = window.prompt("Choose a new passcode (at least 4 characters).");
    if (next === null) return;
    if (next.length < 4) {
      setStatus(globalStatus, "Passcodes must have at least 4 characters.", true);
      return;
    }
    localStorage.setItem(PASSCODE_KEY, next);
    setStatus(globalStatus, "Passcode updated for this browser.");
  });

  async function loadInitialBrandLogo() {
    try {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      let brand = savedDraft ? JSON.parse(savedDraft).brand : null;
      if (!brand) {
        const response = await fetch(`./data.json?t=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`data.json returned HTTP ${response.status}.`);
        brand = (await response.json()).brand;
      }
      if (!brand) throw new Error("data.json is missing brand information.");
      renderAdminBrandLogo(brand.logoImage, brand.logoMark);
    } catch (error) {
      setStatus(loginStatus, `Could not load the brand logo: ${error.message}`, true);
    }
  }

  window.addEventListener("beforeunload", () => {
    pendingUploadPreviews.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
  });

  document.addEventListener("DOMContentLoaded", () => {
    showGate();
    loadInitialBrandLogo();
  });
})();
