const filterButtons = document.querySelectorAll(".products-section .filter-button");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const dialog = document.querySelector(".quick-view-dialog");
const dialogImage = dialog.querySelector(".dialog-image > img");
const dialogTitle = dialog.querySelector("#dialog-title");
const dialogDescription = dialog.querySelector(".dialog-description");
const dialogPrice = dialog.querySelector(".dialog-price");
const storyFilterButtons = document.querySelectorAll("[data-story-filter]");
const storyDialog = document.querySelector(".story-dialog");
const storyDialogImage = storyDialog.querySelector(".story-dialog-image img");
const storyDialogTitle = storyDialog.querySelector("#story-dialog-title");
const storyDialogMeta = storyDialog.querySelector(".story-dialog-meta");
const storyDialogCopy = storyDialog.querySelector(".story-dialog-copy");
const storyDialogVideo = storyDialog.querySelector(".story-dialog-video");
const mediaDialog = document.querySelector(".media-dialog");
const mediaDialogTitle = mediaDialog.querySelector("#media-dialog-title");
const mediaDialogPlayer = mediaDialog.querySelector(".media-dialog-player");
const mediaDialogNote = mediaDialog.querySelector(".media-dialog-note");

let storyContent = {
  milestone: {
    title: "One more year of scoops, smiles, and community",
    category: "Company Events",
    date: "November 18, 2026",
    copy: [
      "Every scoop carries a little piece of the people and place that made it possible. This month, we’re celebrating another milestone for Dahon & Cream and feeling grateful for every neighbor who has shared a taste, a kind word, or a recommendation.",
      "We started with a simple idea: bring a familiar local ingredient into a joyful, creamy treat. Today, our kitchen is still small-batch, still local, and still happiest when our goods are shared around the table.",
      "Thank you for growing with us. Here’s to many more good things, made here."
    ],
    videoUrl: ""
  },
  "batch-day": {
    title: "A little peek at Malunggay batch day",
    category: "Behind the Scenes",
    date: "November 6, 2026",
    copy: [
      "Batch day begins with fresh ingredients, a clean kitchen, and plenty of care. We prepare our Malunggay Ice Cream in small quantities so each batch gets the attention it deserves.",
      "From blending the signature green into a smooth, creamy base to getting every tub ready for a happy home, there’s a lot of thoughtful work behind each scoop."
    ],
    videoUrl: ""
  },
  "new-pint": {
    title: "Your favorite green scoop, now by the pint",
    category: "Product Launches",
    date: "October 22, 2026",
    copy: [
      "Some treats are too good to keep to one scoop. Our Malunggay Ice Cream pint brings the same small-batch favorite home, ready for a quiet evening or a table full of friends.",
      "Ask us about current availability and pickup when you message to order."
    ],
    videoUrl: ""
  },
  "market-day": {
    title: "Thank you for making market day so lovely",
    category: "Company Events",
    date: "October 10, 2026",
    copy: [
      "We loved bringing our homemade goods to the local market and meeting the people behind so many familiar faces online.",
      "Thank you for stopping by, trying a taste, and sharing your stories with us. We’ll keep you posted about our next community day."
    ],
    videoUrl: ""
  },
  "ingredient-notes": {
    title: "Why malunggay belongs in our story",
    category: "Behind the Scenes",
    date: "September 27, 2026",
    copy: [
      "Malunggay is a familiar part of many local kitchens, and its fresh, earthy character inspired the flavor that started our ice cream journey.",
      "We pair that local inspiration with a creamy base to make a scoop that feels both comforting and a little unexpected."
    ],
    videoUrl: ""
  },
  "kaya-spread": {
    title: "A cozy new jar for your breakfast table",
    category: "Product Launches",
    date: "September 12, 2026",
    copy: [
      "Our coconut kaya spread is a small-batch pantry treat with a silky texture and a gentle, fragrant sweetness.",
      "Spread it on warm bread, add a spoonful to breakfast, or enjoy it however you like. Message us to check this week’s availability."
    ],
    videoUrl: ""
  }
};

let mediaContent = {
  "kitchen-tour": { title: "A little peek inside our kitchen", videoUrl: "" },
  "fresh-scoop": { title: "Freshly scooped, just for you", videoUrl: "" },
  "market-moments": { title: "Little moments from market day", videoUrl: "" },
  "product-story": { title: "The story behind our green scoop", videoUrl: "" }
};

function normalizeVideoSource(rawUrl = "") {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { kind: "none", src: "", fallbackUrl: "" };
  }

  if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(trimmed)) {
    return { kind: "video", src: trimmed, fallbackUrl: trimmed };
  }

  if (/youtube\.com\/embed\/|facebook\.com\/plugins\/video\.php/i.test(trimmed)) {
    return { kind: "iframe", src: trimmed, fallbackUrl: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      if (id) {
        return {
          kind: "iframe",
          src: `https://www.youtube.com/embed/${encodeURIComponent(id)}`,
          fallbackUrl: trimmed
        };
      }
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      let id = parsed.searchParams.get("v");
      if (!id) {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (["shorts", "embed", "live"].includes(parts[0]) && parts[1]) {
          id = parts[1];
        }
      }
      if (id) {
        return {
          kind: "iframe",
          src: `https://www.youtube.com/embed/${encodeURIComponent(id)}`,
          fallbackUrl: trimmed
        };
      }
    }

    if (host === "drive.google.com" && parsed.protocol === "https:") {
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts[0] === "file" && parts[1] === "d" && parts[2] && parts[3] === "preview") {
        return {
          kind: "iframe",
          src: `https://drive.google.com${parsed.pathname}${parsed.search}`,
          fallbackUrl: trimmed
        };
      }
    }

    if (host === "facebook.com" || host === "m.facebook.com" || host === "fb.watch") {
      const encoded = encodeURIComponent(trimmed);
      return {
        kind: "iframe",
        src: `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&width=560`,
        fallbackUrl: trimmed
      };
    }

    if (parsed.protocol === "https:") {
      return { kind: "fallback", src: "", fallbackUrl: trimmed };
    }
  } catch (_) {
    if (/\.(mp4|webm|ogg)$/i.test(trimmed)) {
      return { kind: "video", src: trimmed, fallbackUrl: trimmed };
    }
  }

  return { kind: "fallback", src: "", fallbackUrl: trimmed };
}

function appendFallbackLink(fallbackUrl, noteEl, message) {
  if (!noteEl) return;
  noteEl.hidden = false;
  noteEl.textContent = message + " ";
  if (fallbackUrl && /^https?:\/\//i.test(fallbackUrl)) {
    const link = document.createElement("a");
    link.href = fallbackUrl;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = "Open video ↗";
    noteEl.append(link);
  }
}

function renderVideoPlayer(container, rawUrl, title, noteEl) {
  container.replaceChildren();
  if (noteEl) {
    noteEl.hidden = true;
    noteEl.textContent = "";
  }

  const info = normalizeVideoSource(rawUrl);

  if (info.kind === "video") {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = info.src;
    video.addEventListener("error", () => {
      container.replaceChildren();
      appendFallbackLink(info.fallbackUrl, noteEl, "Could not play this video file directly.");
    }, { once: true });
    container.append(video);
    return;
  }

  if (info.kind === "iframe") {
    container.append(makeEmbedFrame(info.src, title));
    appendFallbackLink(info.fallbackUrl, noteEl, "If the video does not load inside the player, open it directly:");
    return;
  }

  appendFallbackLink(
    info.fallbackUrl,
    noteEl,
    info.fallbackUrl
      ? "This link cannot be embedded directly inside the box. Open it here:"
      : "No video link added yet. Paste a YouTube, Facebook video, Google Drive /preview, or .mp4 URL in admin.html."
  );
}

function createElement(tagName, className = "", text = "") {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function setImageSource(image, source, alt, fallback) {
  image.src = source;
  image.alt = alt || "";
  image.removeAttribute("data-fallback-bound");
  if (fallback) image.dataset.fallback = fallback;
  else image.removeAttribute("data-fallback");
}

function setAnchorLabel(anchor, label) {
  const arrow = anchor.querySelector("span[aria-hidden='true']");
  if (arrow) anchor.replaceChildren(document.createTextNode(`${label} `), arrow);
  else anchor.textContent = label;
}

function setTwoLineHeading(heading, lines, emphasis, prefix = "") {
  const lineBreak = document.createElement("br");
  const emphasizedText = createElement("em", "", emphasis);
  heading.replaceChildren(
    document.createTextNode(lines[0]),
    lineBreak,
    document.createTextNode(prefix),
    emphasizedText
  );
}

function renderBrand(data) {
  const brand = data.brand;
  document.title = brand.browserTitle;

  const descriptionMeta = document.querySelector('meta[name="description"]');
  if (descriptionMeta) descriptionMeta.content = brand.description;
  const metaValues = {
    "og:site_name": brand.name,
    "og:title": brand.openGraphTitle,
    "og:description": brand.openGraphDescription,
    "og:image": brand.openGraphImage,
    "og:url": brand.openGraphUrl
  };
  Object.keys(metaValues).forEach((property) => {
    const meta = document.querySelector(`meta[property="${property}"]`);
    if (meta) meta.content = metaValues[property];
  });

  document.querySelectorAll(".brand").forEach((brandLink) => {
    brandLink.setAttribute("aria-label", `${brand.name} home`);
  });
  document.querySelectorAll(".brand-mark").forEach((mark) => {
    renderBrandMark(mark, brand.logoImage, brand.logoMark);
  });
  document.querySelectorAll(".brand-name").forEach((name) => {
    const parts = brand.name.toLowerCase().split("&");
    if (parts.length === 2) {
      name.replaceChildren(
        document.createTextNode(`${parts[0].trim()} `),
        createElement("i", "", "&"),
        document.createTextNode(` ${parts[1].trim()}`)
      );
    } else {
      name.textContent = brand.name;
    }
  });
  document.querySelectorAll('a[href*="facebook.com"]').forEach((link) => {
    link.href = brand.facebookUrl;
  });

  const navOrder = document.querySelector(".nav-order");
  if (navOrder) setAnchorLabel(navOrder, "Follow on Facebook");
  const aboutLink = document.querySelector(".about-intro .text-link");
  if (aboutLink) setAnchorLabel(aboutLink, data.about.linkLabel);
  const footerBrandText = document.querySelector(".footer-brand-col > p");
  if (footerBrandText) footerBrandText.textContent = brand.tagline;

  const contactBand = document.querySelector(".contact-band");
  if (contactBand) {
    contactBand.querySelector(".eyebrow").textContent = brand.contactBand.eyebrow;
    setTwoLineHeading(
      contactBand.querySelector("h2"),
      brand.contactBand.titleLines,
      brand.contactBand.titleLines[1].replace(/^a\s+/i, ""),
      brand.contactBand.titleLines[1].match(/^a\s+/i)?.[0] || ""
    );
    setAnchorLabel(contactBand.querySelector(".button-cream"), brand.contactBand.button);
  }
  const goodsOrder = document.querySelector(".goods-order a");
  if (goodsOrder) setAnchorLabel(goodsOrder, "Message to Order");
  const orderLink = document.querySelector(".dialog-order");
  if (orderLink) orderLink.href = brand.facebookUrl;

  renderFooter(brand);
}

function renderBrandMark(mark, imagePath, logoMark) {
  const fallback = () => {
    mark.replaceChildren(
      document.createTextNode(logoMark || "g"),
      createElement("span", "", ".")
    );
  };
  const path = typeof imagePath === "string" ? imagePath.trim() : "";
  if (!path) {
    fallback();
    return;
  }
  const image = createElement("img");
  image.alt = "";
  image.addEventListener("error", fallback, { once: true });
  mark.replaceChildren(image);
  image.src = path;
}

function renderHero(hero) {
  const eyebrow = document.querySelector(".hero-copy > .eyebrow");
  const eyebrowDot = createElement("span", "eyebrow-dot");
  eyebrowDot.setAttribute("aria-hidden", "true");
  eyebrow.replaceChildren(eyebrowDot, document.createTextNode(hero.eyebrow));
  setTwoLineHeading(
    document.querySelector("#hero-title"),
    hero.titleLines,
    hero.titleEmphasis
  );
  document.querySelector(".hero-lede").textContent = hero.description;

  const featuredDate = document.querySelector(".featured-date");
  const featuredIcon = createElement("span", "", "✳");
  featuredIcon.setAttribute("aria-hidden", "true");
  const date = createElement("time", "", hero.featuredDate);
  date.dateTime = hero.featuredDateTime;
  featuredDate.replaceChildren(
    featuredIcon,
    document.createTextNode(`${hero.featuredStoryLabel} `),
    date
  );
  const storyButton = document.querySelector(".hero-actions [data-open-story]");
  storyButton.dataset.openStory = hero.featuredStoryId;
  setAnchorLabel(storyButton, hero.storyButton);
  setAnchorLabel(document.querySelector(".hero-actions .button-outline"), hero.goodsButton);
  document.querySelector(".hero-note span:last-child").textContent = hero.note;
  const heroImage = document.querySelector(".hero-photo");
  setImageSource(heroImage, hero.image, hero.imageAlt, hero.imageFallback);
  document.querySelector(".hero-caption span:last-child").textContent = hero.caption;
  const sticker = document.querySelector(".hero-sticker");
  sticker.querySelector("span:first-child").textContent = hero.stickerTop;
  sticker.querySelector("strong").textContent = hero.stickerText;
}

function renderStoryCard(story) {
  const card = createElement("article", "story-card");
  card.dataset.storyCategory = story.category;
  const imageLink = createElement("a", "story-image");
  imageLink.href = `#story-${story.id}`;
  imageLink.dataset.openStory = story.id;
  imageLink.setAttribute("aria-label", story.ariaLabel);
  const image = createElement("img");
  setImageSource(image, story.image, story.imageAlt, story.imageFallback);
  image.loading = "lazy";
  const dateBadge = createElement("span", "story-date");
  const day = createElement("b", "", story.dateTime.slice(8, 10));
  const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" })
    .format(new Date(`${story.dateTime}T00:00:00Z`))
    .toUpperCase();
  dateBadge.append(day, document.createTextNode(` ${month}`));
  imageLink.append(image, dateBadge);

  const content = createElement("div", "story-content");
  const meta = createElement("p", "story-meta");
  meta.append(
    createElement("span", "", story.categoryLabel),
    createElement("time", "", story.date)
  );
  meta.querySelector("time").dateTime = story.dateTime;
  const title = createElement("h3", "", story.title);
  const excerpt = createElement("p", "", story.excerpt);
  const readButton = createElement("button", "story-read");
  readButton.type = "button";
  readButton.dataset.openStory = story.id;
  readButton.append(document.createTextNode("Read More "));
  readButton.append(createElement("span", "", "↗"));
  readButton.lastElementChild.setAttribute("aria-hidden", "true");
  content.append(meta, title, excerpt, readButton);
  card.append(imageLink, content);
  return card;
}

function renderUpdates(updates) {
  document.querySelector("#story-grid").replaceChildren(
    ...updates.map(renderStoryCard)
  );
  const labels = {
    all: "All Posts",
    events: "Company Events",
    "behind-scenes": "Behind the Scenes",
    launches: "Product Launches"
  };
  const counts = { all: updates.length };
  Object.keys(labels).filter((key) => key !== "all").forEach((category) => {
    counts[category] = updates.filter((story) => story.category === category).length;
  });
  storyFilterButtons.forEach((button) => {
    const category = button.dataset.storyFilter;
    button.replaceChildren(
      document.createTextNode(labels[category]),
      createElement("span", "", String(counts[category] || 0))
    );
  });
  const activeFilter = document.querySelector("[data-story-filter].is-active")?.dataset.storyFilter || "all";
  document.querySelectorAll(".story-card").forEach((card) => {
    card.hidden = activeFilter !== "all" && card.dataset.storyCategory !== activeFilter;
  });
}

function renderMedia(media) {
  document.querySelector("#media .section-heading .eyebrow").textContent = media.eyebrow;
  document.querySelector("#media-title").replaceChildren(
    document.createTextNode(media.titlePrefix),
    createElement("em", "", media.titleEmphasis)
  );
  document.querySelector("#media .section-intro").textContent = media.description;

  const featured = media.videos.find((video) => video.id === media.featuredId);
  if (!featured) throw new Error("The featured media entry is missing.");
  setImageSource(
    document.querySelector(".media-feature-player img"),
    featured.image,
    featured.imageAlt,
    featured.imageFallback
  );
  const featurePlay = document.querySelector(".media-feature-player [data-open-media]");
  featurePlay.dataset.openMedia = featured.id;
  featurePlay.setAttribute("aria-label", featured.ariaLabel);
  document.querySelector(".media-duration").textContent = featured.duration;
  const featureCopy = document.querySelector(".media-feature-copy");
  featureCopy.querySelector(".eyebrow").textContent = media.featuredEyebrow;
  featureCopy.querySelector("h3").textContent = media.featuredHeadline;
  featureCopy.querySelector("p:not(.eyebrow)").textContent = media.featuredDescription;
  const featureButton = featureCopy.querySelector("[data-open-media]");
  featureButton.dataset.openMedia = featured.id;

  const cards = media.videos.filter((video) => video.id !== media.featuredId).map((video) => {
    const card = createElement("article", "media-card");
    const button = createElement("button", "media-thumb");
    button.type = "button";
    button.dataset.openMedia = video.id;
    button.setAttribute("aria-label", video.ariaLabel);
    const image = createElement("img");
    setImageSource(image, video.image, video.imageAlt, video.imageFallback);
    image.loading = "lazy";
    const playIcon = createElement("span", "play-icon", "▶");
    playIcon.setAttribute("aria-hidden", "true");
    button.append(image, playIcon);
    const copy = createElement("div");
    copy.append(
      createElement("span", "media-type", video.type),
      createElement("h3", "", video.title)
    );
    card.append(button, copy);
    return card;
  });
  document.querySelector(".media-grid").replaceChildren(...cards);
}

function renderProductCard(product) {
  const card = createElement("article", "product-card");
  card.dataset.category = product.category;
  card.dataset.name = product.name;
  card.dataset.price = product.price;
  card.dataset.description = product.description;
  const gallery = productGalleryImages(product);
  card.dataset.gallery = JSON.stringify(gallery);
  const productImage = createElement("div", `product-image ${product.imageClass}`);
  const badge = createElement("span", `product-badge ${product.badgeClass}`.trim(), product.badge);
  const image = createElement("img");
  setImageSource(image, product.image, product.imageAlt, product.imageFallback);
  image.loading = "lazy";
  productImage.append(badge, image);
  if (gallery.length > 1) {
    productImage.append(createElement("span", "product-photo-count", `${gallery.length} photos`));
  }

  const info = createElement("div", "product-info");
  const titleRow = createElement("div", "product-title-row");
  titleRow.append(createElement("h3", "", product.name));
  const price = createElement("span", "price");
  price.append(document.createTextNode(product.priceValue));
  if (product.priceUnit) price.append(createElement("small", "", ` ${product.priceUnit}`));
  titleRow.append(price);
  const excerpt = createElement("p", "", product.excerpt);
  const quickView = createElement("button", "quick-view");
  quickView.type = "button";
  quickView.append(document.createTextNode("Quick view "));
  const arrow = createElement("span", "", "↗");
  arrow.setAttribute("aria-hidden", "true");
  quickView.append(arrow);
  info.append(titleRow, excerpt, quickView);
  card.append(productImage, info);
  return card;
}

function productGalleryImages(product) {
  const sources = [product.image, product.secondImage, ...(Array.isArray(product.images) ? product.images : [])];
  const seen = new Set();
  return sources
    .filter((source) => typeof source === "string" && source.trim())
    .map((source) => source.trim())
    .filter((source) => {
      if (seen.has(source)) return false;
      seen.add(source);
      return true;
    })
    .map((source, index) => ({
      src: source,
      alt: index === 0 ? product.imageAlt || product.name : product.secondImageAlt || product.imageAlt || product.name,
      fallback: index === 0 ? product.imageFallback : product.secondImageFallback || ""
    }));
}

function renderQuickViewGallery(gallery) {
  const existingControls = dialog.querySelector(".dialog-gallery-controls");
  if (existingControls) existingControls.remove();
  const images = Array.isArray(gallery) ? gallery : [];
  if (!images.length) {
    dialogImage.removeAttribute("src");
    dialogImage.alt = "";
    return;
  }

  let controls = null;
  const showImage = (index) => {
    const image = images[index];
    setImageSource(dialogImage, image.src, image.alt, image.fallback);
    bindImageFallbacks();
    if (controls) {
      controls.querySelectorAll("button").forEach((button, buttonIndex) => {
        button.setAttribute("aria-pressed", String(buttonIndex === index));
      });
    }
  };
  if (images.length > 1) {
    controls = createElement("div", "dialog-gallery-controls");
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Product photos");
    images.forEach((image, index) => {
      const thumbnailButton = createElement("button", "dialog-gallery-thumb");
      thumbnailButton.type = "button";
      thumbnailButton.setAttribute("aria-label", `Show photo ${index + 1} of ${images.length}`);
      thumbnailButton.setAttribute("aria-pressed", "false");
      const thumbnail = createElement("img");
      thumbnail.alt = "";
      thumbnail.loading = "lazy";
      let usingFallback = false;
      thumbnail.addEventListener("error", () => {
        if (image.fallback && !usingFallback) {
          usingFallback = true;
          thumbnail.src = image.fallback;
        } else {
          thumbnailButton.hidden = true;
        }
      });
      thumbnail.src = image.src;
      thumbnailButton.append(thumbnail);
      thumbnailButton.addEventListener("click", () => showImage(index));
      controls.append(thumbnailButton);
    });
    dialog.querySelector(".dialog-image").append(controls);
  }
  showImage(0);
}

function renderProducts(goods) {
  document.querySelector("#product-grid").replaceChildren(...goods.map(renderProductCard));
  const counts = {
    all: goods.length,
    "ice-cream": goods.filter((product) => product.category === "ice-cream").length,
    "other-goods": goods.filter((product) => product.category === "other-goods").length
  };
  filterButtons.forEach((button) => {
    const count = button.querySelector("span");
    if (count) count.textContent = String(counts[button.dataset.filter] || 0);
  });
  const activeFilter = document.querySelector(".products-section [data-filter].is-active")?.dataset.filter || "all";
  document.querySelectorAll(".product-card").forEach((card) => {
    card.hidden = activeFilter !== "all" && card.dataset.category !== activeFilter;
  });
}

function renderAbout(about, brand, team) {
  document.querySelector(".about-intro .eyebrow").textContent = about.eyebrow;
  setTwoLineHeading(
    document.querySelector("#about-title"),
    about.titleLines,
    about.titleEmphasis,
    about.titlePrefix
  );
  document.querySelector(".about-intro > p:not(.eyebrow)").textContent = about.story;
  document.querySelector("#mission-title").textContent = about.missionTitle || "Our Mission";
  document.querySelector("#mission-text").textContent = about.missionText || about.mission || "";
  document.querySelector("#vision-title").textContent = about.visionTitle || "Our Vision";
  document.querySelector("#vision-text").textContent = about.visionText || about.vision || "";
  const aboutLink = document.querySelector(".about-intro .text-link");
  aboutLink.href = brand.facebookUrl;
  setAnchorLabel(aboutLink, about.linkLabel);

  const highlights = about.highlights.map((highlight, index) => {
    const item = createElement("article", "highlight-item");
    item.append(createElement("span", "highlight-number", String(index + 1).padStart(2, "0")));
    const icon = createElement("span", `highlight-icon ${highlight.iconClass}`, highlight.icon);
    icon.setAttribute("aria-hidden", "true");
    const content = createElement("div");
    content.append(
      createElement("h3", "", highlight.title),
      createElement("p", "", highlight.description)
    );
    const arrow = createElement("span", "highlight-arrow", "↗");
    arrow.setAttribute("aria-hidden", "true");
    item.append(icon, content, arrow);
    return item;
  });
  document.querySelector(".highlight-list").replaceChildren(...highlights);
  renderTeam(about, team);
}

function teamInitials(name) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function renderTeamMember(member, isLead = false) {
  const card = createElement("article", `team-member${isLead ? " team-member-lead" : ""}`);
  const avatar = createElement("div", "team-avatar");
  avatar.setAttribute("aria-hidden", "true");
  const initials = createElement("span", "team-initials", teamInitials(member.name));
  const photo = typeof member.photo === "string" ? member.photo.trim() : "";
  if (photo) {
    const image = createElement("img");
    image.alt = "";
    image.src = photo;
    image.addEventListener("error", () => avatar.replaceChildren(initials), { once: true });
    avatar.append(image);
  } else {
    avatar.append(initials);
  }

  const details = createElement("div", "team-member-details");
  if (isLead) details.append(createElement("span", "team-lead-label", "Production lead"));
  details.append(
    createElement("h3", "", member.name),
    createElement("p", "", member.role)
  );
  card.append(avatar, details);
  return card;
}

function renderTeam(about, team) {
  document.querySelector("#team-introduction").textContent = team.introduction || about.teamIntroduction || "";
  const members = Array.isArray(team.members) ? team.members : (Array.isArray(about.team) ? about.team : []);
  const leadSlot = document.querySelector("#team-lead");
  const memberGrid = document.querySelector("#team-members");
  const connector = document.querySelector(".team-tree-connector");
  leadSlot.replaceChildren();
  memberGrid.replaceChildren();
  connector.hidden = members.length < 2;

  if (!members.length) {
    leadSlot.append(createElement("p", "team-empty", "Team members will be added soon."));
    return;
  }

  leadSlot.append(renderTeamMember(members[0], true));
  memberGrid.append(...members.slice(1).map((member) => renderTeamMember(member)));
}

function renderFooter(brand) {
  const columns = document.querySelectorAll(".footer-column");
  const location = brand.location;
  columns[0].querySelector("h3").textContent = location.title;
  const locationText = columns[0].querySelector("p");
  locationText.replaceChildren(
    document.createTextNode(location.area),
    document.createElement("br"),
    document.createTextNode(location.address)
  );
  const directions = columns[0].querySelector("a");
  directions.href = location.directionsUrl;
  setAnchorLabel(directions, "Get directions ↗");

  const hours = brand.hours;
  columns[1].querySelector("h3").textContent = hours.title;
  const hoursText = columns[1].querySelector("p");
  const hourNodes = [];
  hours.days.forEach((entry, index) => {
    if (index) hourNodes.push(document.createElement("br"));
    hourNodes.push(
      document.createTextNode(`${entry.day} `),
      createElement("span", "", entry.time)
    );
  });
  hoursText.replaceChildren(...hourNodes);
  columns[1].querySelector("small").textContent = hours.note;

  const contact = brand.contact;
  columns[2].querySelector("h3").textContent = contact.title;
  const contactLinks = columns[2].querySelectorAll("a");
  contactLinks[0].href = brand.facebookUrl;
  contactLinks[0].textContent = "Facebook Messenger ↗";
  contactLinks[1].href = contact.phoneUrl;
  contactLinks[1].textContent = contact.phone;
  columns[2].querySelector("small").textContent = contact.note;
  const footerBottom = document.querySelector(".footer-bottom");
  footerBottom.querySelector("span:first-child").textContent = brand.footerCopyright;
  footerBottom.querySelector("span:last-child").firstChild.nodeValue = `${brand.footerSignoff} `;
}

function validatePageData(data) {
  if (
    !data || !data.brand || !data.hero || !data.media || !data.about ||
    !Array.isArray(data.updates) || !Array.isArray(data.media.videos) ||
    !Array.isArray(data.goods) || !Array.isArray(data.about.highlights) ||
    (!Array.isArray(data.team && data.team.members) && !Array.isArray(data.about.team))
  ) {
    throw new Error("data.json is missing required page content.");
  }
  if (
    !data.updates.length || !data.goods.length || !data.media.videos.length ||
    !data.updates.some((story) => story.id === data.hero.featuredStoryId) ||
    !data.media.videos.some((video) => video.id === data.media.featuredId)
  ) {
    throw new Error("data.json has incomplete featured content.");
  }
}

function renderPageData(data) {
  validatePageData(data);
  const team = data.team && Array.isArray(data.team.members)
    ? data.team
    : { introduction: data.about.teamIntroduction, members: data.about.team };
  storyContent = {};
  data.updates.forEach((story) => {
    storyContent[story.id] = {
      title: story.title,
      category: story.categoryLabel,
      date: story.date,
      copy: story.copy,
      videoUrl: story.videoUrl,
      image: story.image,
      imageFallback: story.imageFallback
    };
  });
  mediaContent = {};
  data.media.videos.forEach((video) => {
    mediaContent[video.id] = { title: video.title, videoUrl: video.videoUrl };
  });

  renderBrand(data);
  renderHero(data.hero);
  renderUpdates(data.updates);
  renderMedia(data.media);
  renderProducts(data.goods);
  renderAbout(data.about, data.brand, team);
  bindImageFallbacks();
}

async function loadPageData() {
  try {
    const response = await fetch(`./data.json?t=${Date.now()}`);
    if (!response.ok) throw new Error(`Request failed with status ${response.status}.`);
    renderPageData(await response.json());
  } catch (error) {
    console.error("Could not load data.json; using the existing page content.", error);
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const activeFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    document.querySelectorAll(".product-card").forEach((card) => {
      card.hidden = activeFilter !== "all" && card.dataset.category !== activeFilter;
    });
  });
});

storyFilterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const activeFilter = button.dataset.storyFilter;
    storyFilterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    document.querySelectorAll(".story-card").forEach((card) => {
      card.hidden = activeFilter !== "all" && card.dataset.storyCategory !== activeFilter;
    });
  });
});

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-open-story]");
  if (!control) return;
  event.preventDefault();
  const story = storyContent[control.dataset.openStory];
  const card = control.closest(".story-card");
  const image = card
    ? card.querySelector(".story-image img")
    : document.querySelector(".hero-photo");

  if (!story || !image) return;

  storyDialogTitle.textContent = story.title;
  storyDialogMeta.textContent = `${story.category} · ${story.date}`;
  storyDialogCopy.replaceChildren(...story.copy.map((paragraphText) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = paragraphText;
    return paragraph;
  }));
  setImageSource(
    storyDialogImage,
    image.currentSrc || image.src,
    image.alt,
    image.dataset.fallback || story.imageFallback
  );
  const rawStoryVideo = story.videoUrl || story.videoEmbed || "";
  storyDialogVideo.hidden = !rawStoryVideo.trim();
  if (rawStoryVideo.trim()) {
    renderVideoPlayer(storyDialogVideo, rawStoryVideo, `${story.title} video`, null);
  } else {
    storyDialogVideo.replaceChildren();
  }
  bindImageFallbacks();
  storyDialog.showModal();
  document.body.classList.add("dialog-open");
});

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-open-media]");
  if (!control) return;
  const media = mediaContent[control.dataset.openMedia];
  if (!media) return;

  mediaDialogTitle.textContent = media.title;
  const rawMediaUrl = media.videoUrl || media.embedUrl || "";
  renderVideoPlayer(mediaDialogPlayer, rawMediaUrl, media.title, mediaDialogNote);

  mediaDialog.showModal();
  document.body.classList.add("dialog-open");
});

function makeEmbedFrame(url, title) {
  const frame = document.createElement("iframe");
  frame.src = url;
  frame.title = title;
  frame.loading = "lazy";
  frame.allowFullscreen = true;
  frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  return frame;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest(".quick-view");
  if (!button) return;
  const card = button.closest(".product-card");

  dialogTitle.textContent = card.dataset.name;
  dialogDescription.textContent = card.dataset.description;
  dialogPrice.textContent = card.dataset.price;
  const gallery = JSON.parse(card.dataset.gallery || "[]");
  if (!gallery.length) {
    const image = card.querySelector(".product-image img");
    gallery.push({
      src: image.currentSrc || image.src,
      alt: image.alt,
      fallback: image.dataset.fallback || ""
    });
  }
  renderQuickViewGallery(gallery);
  dialog.showModal();
  document.body.classList.add("dialog-open");
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

storyDialog.querySelector(".dialog-close").addEventListener("click", () => storyDialog.close());
storyDialog.addEventListener("close", () => {
  storyDialogVideo.replaceChildren();
  document.body.classList.remove("dialog-open");
});
storyDialog.addEventListener("click", (event) => {
  if (event.target === storyDialog) storyDialog.close();
});

mediaDialog.querySelector(".dialog-close").addEventListener("click", () => mediaDialog.close());
mediaDialog.addEventListener("close", () => {
  mediaDialogPlayer.replaceChildren();
  document.body.classList.remove("dialog-open");
});
mediaDialog.addEventListener("click", (event) => {
  if (event.target === mediaDialog) mediaDialog.close();
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  navLinks.classList.toggle("is-open", !isExpanded);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navLinks.classList.remove("is-open");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navLinks.classList.remove("is-open");
  }
});

function bindImageFallbacks() {
  document.querySelectorAll("img[data-fallback]").forEach((image) => {
    if (image.hasAttribute("data-fallback-bound")) return;
    image.setAttribute("data-fallback-bound", "true");
    const useFallback = () => {
      if (image.dataset.fallback && image.naturalWidth === 0) {
        image.src = image.dataset.fallback;
        image.removeAttribute("data-fallback");
      }
    };

    image.addEventListener("error", useFallback, { once: true });
    if (image.complete && image.naturalWidth === 0) useFallback();
  });
}

bindImageFallbacks();
loadPageData();