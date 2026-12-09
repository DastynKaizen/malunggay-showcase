(() => {
  "use strict";

  const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61587491836593";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const defaultSwot = {
    eyebrow: "The Good Leaf Company",
    title: "Strategic Outlook — SWOT Analysis",
    subtitle: "A thoughtful look at how The Good Leaf Company evaluates its market position and finds room to grow.",
    items: [
      {
        number: "01",
        category: "Strengths",
        title: "Unique Superfood Formulation",
        description: "Core strength lies in infusing a delicious, creamy ice cream base with nutrient-rich Malunggay—offering a guilt-free indulgence that differentiates the brand from traditional ice cream and appeals to health-conscious consumers."
      },
      {
        number: "02",
        category: "Weaknesses",
        title: "Flavor Balance & Consumer Education",
        description: "Integrating an herbaceous green without compromising expected sweetness and creaminess requires precise formulation, alongside consumer education to shift perceptions away from savory vegetable dishes."
      },
      {
        number: "03",
        category: "Opportunities",
        title: "Functional & Local Food Trends",
        description: "Capitalize on the rising demand for functional, natural, plant-based, and locally sourced treats—with future potential to expand into complementary herbal infusions like Turmeric or Ginger."
      },
      {
        number: "04",
        category: "Threats",
        title: "Saturated Market & Price Sensitivity",
        description: "Competing against established frozen dessert brands, rapidly shifting consumer preferences, and budget-conscious trade-downs during tighter economic periods."
      }
    ]
  };
  const defaultDossier = {
    eyebrow: "Five field notes",
    title: "A scoop with five sides",
    titleLines: ["A scoop with", "five sides."],
    titleEmphasis: "five sides.",
    intro: "Open a chapter to explore the people, product, feedback, outreach, and campaigns behind The Good Leaf Company.",
    items: [
      {
        number: "01",
        title: "Brand Story & Values",
        summary: "The Good Leaf Company is a student-led business bringing nutrition and sweetness together, one scoop at a time.",
        details: [
          { label: "Introduction", text: "Malunggay Ice Cream brings a familiar local leaf into a creamy, affordable treat." },
          { label: "About us", text: "We are a student-led team turning nutritious, locally available ingredients into a satisfying dessert." },
          { label: "Mission", text: "To offer delicious, affordable food innovations using nutritious, locally available ingredients—and invite more people to enjoy the goodness of malunggay through satisfying products." },
          { label: "Vision", text: "To grow into a recognized and trusted student-led food business that inspires people to appreciate locally available ingredients and discover how nutrition and deliciousness can go together." },
          { label: "Core values", text: "Creativity, teamwork, affordability, product quality, and customer satisfaction." }
        ]
      },
      {
        number: "02",
        title: "5 oz Malunggay Ice Cream",
        summary: "A creamy 5 oz cup of Malunggay Ice Cream for ₱25.",
        details: [
          { label: "Price and size", text: "₱25 per 5 oz cup." },
          { label: "Ingredients", text: "Fresh malunggay, milk, sugar, cream, kremdensada, evaporated milk, natural flavor." },
          { label: "Pickup and meet-ups", text: "Purok 19, College Park, Maramag; meet-ups at CMU and College Park." }
        ]
      },
      {
        number: "03",
        title: "Consumer Survey (30 Tasters)",
        summary: "Thirty tasters in Valencia City shared feedback on the product's taste, creaminess, and balanced sweetness.",
        details: [
          { label: "Community sample", text: "Purok 3 Poblacion and Purok 6 Catumbalon in Valencia City." },
          { label: "Evaluation highlights", text: "Respondents praised the taste, creamy texture, and balanced sweetness." },
          { label: "Recommendation", text: "30/30 respondents said they would recommend the product." }
        ]
      },
      {
        number: "04",
        title: "Sales Promotions & Outreach",
        summary: "Pre-order announcements, bundle and group offers, and sampling can help more neighbors discover a ₱25 cup.",
        details: [
          { label: "Promotion ideas", text: "Share pre-order announcements, bundle or group offers for ₱25 cups, and community sampling invitations." },
          { label: "Outreach", text: "Connect with the GOOD LEAF Company community on the official Facebook page." }
        ],
        actions: [
          { label: "GOOD LEAF Company on Facebook", href: FACEBOOK_URL }
        ]
      },
      {
        number: "05",
        title: "TV & Radio Campaigns",
        summary: "Explore the student team's TV and Radio Advertisements, with the latest media managed in the admin editor.",
        details: [
          { label: "TV Advertisement", text: "Watch the visual product story and promotional message." },
          { label: "Radio Advertisement", text: "Listen to the spoken campaign and product invitation." }
        ],
        actions: [
          { label: "Our TV Advertisement", href: "#tv-advertisement" },
          { label: "Our Radio Advertisement", href: "#radio-advertisement" }
        ]
      }
    ]
  };
  const menuToggle = $(".menu-toggle");
  const navLinks = $(".nav-links");
  const mediaDialog = $(".media-dialog");
  const mediaDialogTitle = $("#media-dialog-title");
  const mediaDialogType = $(".media-dialog-type");
  const mediaDialogPlayer = $(".media-dialog-player");
  const mediaDialogNote = $(".media-dialog-note");
  let mediaContent = {};
  let mediaDialogReturnState = null;

  document.documentElement.classList.add("js-motion");

  function makeElement(tag, className = "", text = "") {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function setImage(image, path, alt, fallback = "") {
    if (!image || !path) return;
    image.alt = alt || "";
    image.src = path;
    image.dataset.fallback = fallback || "";
    if (fallback) {
      image.addEventListener("error", () => {
        if (image.dataset.fallback && image.src !== image.dataset.fallback) {
          image.src = image.dataset.fallback;
        }
      }, { once: true });
    }
  }

  function setHeading(element, firstLine, secondLine, emphasis = secondLine) {
    if (!element) return;
    const emphasized = makeElement("em", "", emphasis);
    element.replaceChildren(
      document.createTextNode(firstLine),
      document.createElement("br"),
      emphasized
    );
  }

  function renderBrand(data) {
    const brand = data.brand;
    document.title = brand.browserTitle || `${brand.name} | Malunggay Ice Cream`;
    const description = $('meta[name="description"]');
    if (description) description.content = brand.description || "";

    const metaValues = {
      "og:site_name": brand.name,
      "og:title": brand.openGraphTitle,
      "og:description": brand.openGraphDescription,
      "og:image": brand.openGraphImage,
      "og:url": FACEBOOK_URL
    };
    Object.entries(metaValues).forEach(([property, value]) => {
      const meta = $(`meta[property="${property}"]`);
      if (meta && value) meta.content = value;
    });

    $$(".brand-name").forEach((element) => { element.textContent = brand.name; });
    $$(".brand").forEach((element) => element.setAttribute("aria-label", `${brand.name} home`));
    $$(".brand-mark img").forEach((image) => {
      setImage(image, brand.logoImage, "");
    });
    $$('a[data-facebook-cta], a[href*="facebook.com"]').forEach((link) => {
      link.href = FACEBOOK_URL;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
    $$("a[data-phone]").forEach((link) => {
      link.href = brand.contact.phoneUrl || "tel:+639658122623";
      link.textContent = brand.contact.phoneDisplay || "0965 812 2623";
    });

    const footerBrand = $(".footer-brand > p");
    if (footerBrand) footerBrand.textContent = brand.name;
    const footerTagline = $(".footer-tagline");
    if (footerTagline) footerTagline.textContent = brand.tagline;
    const footerCopyright = $("#footer-copyright");
    if (footerCopyright) footerCopyright.textContent = brand.footerCopyright || "";
    const footerSignoff = $("#footer-signoff");
    if (footerSignoff) footerSignoff.textContent = "Bringing nutrition and sweetness together, one scoop at a time.";

    const pickup = $("#pickup-info");
    if (pickup) {
      pickup.replaceChildren(
        document.createTextNode(brand.location.pickupMeetup || "Purok 19, College Park, Maramag"),
        document.createElement("br"),
        document.createTextNode(`Meet-ups at ${brand.location.area || "CMU and College Park"}`)
      );
    }
    const mapLink = $("[data-map-link]");
    if (mapLink && brand.location.directionsUrl) mapLink.href = brand.location.directionsUrl;
  }

  function renderHero(hero) {
    $("#hero-eyebrow").textContent = hero.eyebrow;
    const lines = Array.isArray(hero.titleLines) ? hero.titleLines : [];
    if (lines.length >= 2) {
      setHeading($("#hero-title"), lines[0], lines[1], hero.titleEmphasis || lines[1]);
    }
    $("#hero-description").textContent = hero.description || "Bringing nutrition and sweetness together, one scoop at a time.";
    $("#hero-note").textContent = hero.note || "Locally made in Maramag, Bukidnon";
    setImage($("#hero-image"), hero.image, hero.imageAlt, hero.imageFallback);
  }

  function renderMoments(updates) {
    const container = $("#moments-grid");
    if (!container) return;
    const cards = updates.map((story, index) => {
      const card = makeElement("article", "moment-card reveal");
      const image = makeElement("img");
      setImage(image, story.image, story.imageAlt, story.imageFallback);
      image.loading = "lazy";
      const content = makeElement("div");
      content.append(
        makeElement("span", "", `${String(index + 1).padStart(2, "0")} / ${story.categoryLabel || "Our story"}`),
        makeElement("h3", "", story.title),
        makeElement("p", "", story.excerpt)
      );
      card.append(image, content);
      return card;
    });
    container.replaceChildren(...cards);
  }

  function renderAbout(about) {
    $("#about-eyebrow").textContent = about.eyebrow;
    $("#story-title").replaceChildren(
      document.createTextNode((about.titleLines && about.titleLines[0]) || "A familiar leaf,"),
      document.createElement("br"),
      makeElement("em", "", (about.titleLines && about.titleLines[1]) || "a fresh idea.")
    );
    $("#about-introduction").textContent = about.introduction;
    $("#about-story").textContent = about.story;
    $("#mission-title").textContent = about.missionTitle || "Our Mission";
    $("#mission-text").textContent = about.missionText || about.mission || "";
    $("#vision-title").textContent = about.visionTitle || "Our Vision";
    $("#vision-text").textContent = about.visionText || about.vision || "";

    const stack = $("#values-stack");
    const highlights = Array.isArray(about.highlights) ? about.highlights : [];
    stack.replaceChildren(...highlights.map((highlight, index) => {
      const card = makeElement("article", "story-stack-card");
      card.append(
        makeElement("span", "", `${String(index + 1).padStart(2, "0")} / ${highlight.title}`),
        makeElement("h3", "", highlight.title),
        makeElement("p", "", highlight.description)
      );
      return card;
    }));
  }

  function setDossierItemOpen(item, isOpen) {
    const toggle = $(".dossier-toggle", item);
    const panel = $(".dossier-panel", item);
    item.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    panel.setAttribute("aria-hidden", String(!isOpen));
    panel.toggleAttribute("inert", !isOpen);
  }

  function renderDossier(dossier) {
    const source = dossier && typeof dossier === "object" ? dossier : {};
    const textOrFallback = (value, fallback) => (
      typeof value === "string" && value.trim() ? value.trim() : fallback
    );
    $("#dossier-eyebrow").textContent = textOrFallback(source.eyebrow, defaultDossier.eyebrow);
    const titleLines = Array.isArray(source.titleLines) ? source.titleLines : defaultDossier.titleLines;
    if (titleLines.length >= 2 && titleLines[0] && titleLines[1]) {
      setHeading($("#dossier-title"), titleLines[0], titleLines[1], source.titleEmphasis || defaultDossier.titleEmphasis);
    } else {
      $("#dossier-title").textContent = textOrFallback(source.title, defaultDossier.title);
    }
    $("#dossier-intro").textContent = textOrFallback(source.intro, defaultDossier.intro);
    const sourceItems = Array.isArray(source.items) ? source.items : [];
    const cards = defaultDossier.items.map((fallback, index) => {
      const item = sourceItems[index] && typeof sourceItems[index] === "object" ? sourceItems[index] : {};
      const number = textOrFallback(item.number, fallback.number);
      const panelId = `dossier-panel-${index + 1}`;
      const toggleId = `dossier-toggle-${index + 1}`;
      const isOpen = index === 0;
      const card = makeElement("article", "dossier-item reveal");
      const heading = makeElement("h3", "dossier-item-heading");
      const toggle = makeElement("button", "dossier-toggle");
      toggle.type = "button";
      toggle.id = toggleId;
      toggle.dataset.dossierToggle = "true";
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-controls", panelId);
      const numberLabel = makeElement("span", "dossier-number", number);
      const titleLabel = makeElement("span", "dossier-label", textOrFallback(item.title, fallback.title));
      const icon = makeElement("span", "dossier-icon");
      icon.setAttribute("aria-hidden", "true");
      toggle.append(numberLabel, titleLabel, icon);
      heading.append(toggle);

      const panel = makeElement("div", "dossier-panel");
      panel.id = panelId;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", toggleId);
      const inner = makeElement("div", "dossier-panel-inner");
      inner.append(makeElement("p", "dossier-summary", textOrFallback(item.summary, fallback.summary)));
      const details = Array.isArray(item.details) && item.details.length ? item.details : fallback.details;
      const detailList = makeElement("dl", "dossier-details");
      fallback.details.forEach((defaultDetail, detailIndex) => {
        const detail = details[detailIndex] && typeof details[detailIndex] === "object"
          ? details[detailIndex]
          : defaultDetail;
        const row = makeElement("div");
        row.append(
          makeElement("dt", "", textOrFallback(detail.label, defaultDetail.label)),
          makeElement("dd", "", textOrFallback(detail.text, defaultDetail.text))
        );
        detailList.append(row);
      });
      inner.append(detailList);

      const incomingActions = Array.isArray(item.actions) && item.actions.length
        ? item.actions
        : fallback.actions || [];
      const actions = incomingActions.filter((action) => (
        action && (action.href === FACEBOOK_URL || action.href === "#tv-advertisement" || action.href === "#radio-advertisement")
      ));
      if (actions.length) {
        const actionList = makeElement("div", "dossier-actions");
        actions.forEach((action) => {
          const link = makeElement("a", "dossier-link", action.label || "Explore this section");
          link.href = action.href;
          if (action.href === FACEBOOK_URL) {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
          }
          link.append(makeElement("span", "", action.href.startsWith("#") ? "↓" : "↗"));
          link.lastElementChild.setAttribute("aria-hidden", "true");
          actionList.append(link);
        });
        inner.append(actionList);
      }
      panel.append(inner);
      card.append(heading, panel);
      setDossierItemOpen(card, isOpen);
      return card;
    });
    $("#dossier-list").replaceChildren(...cards);
  }

  function renderSwot(swot) {
    const source = swot && typeof swot === "object" ? swot : {};
    const textOrFallback = (value, fallback) => (
      typeof value === "string" && value.trim() ? value.trim() : fallback
    );
    $("#swot-eyebrow").textContent = textOrFallback(source.eyebrow, defaultSwot.eyebrow);
    $("#swot-title").textContent = textOrFallback(source.title, defaultSwot.title);
    $("#swot-subtitle").textContent = textOrFallback(source.subtitle, defaultSwot.subtitle);

    const sourceItems = Array.isArray(source.items) ? source.items : [];
    const cards = defaultSwot.items.map((fallback, index) => {
      const item = sourceItems[index] && typeof sourceItems[index] === "object" ? sourceItems[index] : {};
      const card = makeElement("article", "swot-card reveal");
      card.setAttribute("role", "listitem");
      const number = makeElement("span", "swot-number", textOrFallback(item.number, fallback.number));
      const copy = makeElement("div");
      copy.append(
        makeElement("p", "swot-category", `· ${textOrFallback(item.category, fallback.category)} —`),
        makeElement("h3", "", textOrFallback(item.title, fallback.title)),
        makeElement("p", "", textOrFallback(item.description, fallback.description))
      );
      card.append(number, copy);
      return card;
    });
    $("#swot-cards").replaceChildren(...cards);
  }

  function renderTeam(team) {
    $("#team-introduction").textContent = team.introduction || "";
    const grid = $("#team-grid");
    grid.replaceChildren(...team.members.map((member, index) => {
      const card = makeElement("article", "team-card reveal");
      const nameParts = String(member.name || "").trim().split(/\s+/).filter(Boolean);
      const initials = nameParts.length > 1
        ? `${nameParts[0].charAt(0)}${nameParts[nameParts.length - 1].charAt(0)}`.toUpperCase()
        : (nameParts[0] ? nameParts[0].charAt(0).toUpperCase() : "GL");
      const portrait = makeElement("span", "team-avatar", initials);
      portrait.setAttribute("aria-hidden", "true");
      const photo = typeof member.photo === "string" ? member.photo.trim() : "";
      if (photo) {
        const image = makeElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.addEventListener("load", () => portrait.classList.add("has-photo"), { once: true });
        image.addEventListener("error", () => image.remove(), { once: true });
        image.src = photo;
        portrait.append(image);
      }
      const details = makeElement("div");
      details.append(
        makeElement("h3", "", member.name),
        makeElement("p", "", member.role)
      );
      if (index === 0) card.classList.add("team-lead");
      card.append(portrait, details);
      return card;
    }));
  }

  const defaultIngredients = [
    "Fresh Malunggay Leaves",
    "Milk",
    "Sugar",
    "Cream",
    "Kremdensada / Evaporated Milk",
    "All-Natural Flavor",
    "₱25 Affordable Price"
  ];

  function renderProduct(product, brand) {
    $("#product-title").replaceChildren(
      document.createTextNode("Meet your new"),
      document.createElement("br"),
      makeElement("em", "", "favorite green.")
    );
    const photos = $("#product-photos");
    const galleryItems = [
      { src: product.image, alt: product.imageAlt || product.name, caption: "The cup · 5 oz", className: "product-photo-cup", fallback: product.imageFallback },
      ...(product.secondImage ? [{
        src: product.secondImage,
        alt: product.secondImageAlt || product.name,
        caption: "The story · all-natural flavor",
        className: "product-photo-poster",
        fallback: product.secondImageFallback
      }] : [])
    ];
    photos.replaceChildren(...galleryItems.map((item) => {
      const figure = makeElement("figure", `product-photo ${item.className} reveal`);
      const image = makeElement("img");
      setImage(image, item.src, item.alt, item.fallback);
      image.loading = "lazy";
      figure.append(image, makeElement("figcaption", "", item.caption));
      return figure;
    }));

    const details = $("#product-details");
    const eyebrow = $(".eyebrow", details);
    eyebrow.textContent = product.badge || "Our signature product";
    $("h3", details).textContent = product.name.replace(/\s*\(5 oz\)/i, "");
    $(".product-size", details).replaceChildren(
      document.createTextNode("5 oz cup "),
      makeElement("span", "", "·"),
      document.createTextNode(" "),
      makeElement("strong", "", product.priceValue || product.price || "₱25.00")
    );
    $(".body-copy", details).textContent = product.description;
    const orderLink = $(".button", details);
    orderLink.href = FACEBOOK_URL;
    orderLink.target = "_blank";
    orderLink.rel = "noopener noreferrer";

    const ingredients = Array.isArray(product.ingredientsHighlights) && product.ingredientsHighlights.length
      ? product.ingredientsHighlights
      : defaultIngredients;
    const orbit = $("#ingredient-orbit");
    const ringLabels = $$(".orbit-item", orbit);
    ringLabels.forEach((label, index) => {
      if (ingredients[index]) label.textContent = ingredients[index];
    });
    const grid = $("#ingredient-grid");
    grid.replaceChildren(...ingredients.map((ingredient) => makeElement("span", "ingredient-chip", ingredient)));
  }

  function renderSurvey(survey) {
    $("#survey-title").textContent = survey.title || "A first taste, and a lot to learn.";
    $("#survey-summary").textContent = survey.summary || "";
    $("#survey-locations").textContent = survey.locations || "";
    const respondents = Number(survey.respondents) || 30;
    const recommendations = Number(survey.wouldRecommend) || 30;
    const counters = $$(".counter-number");
    counters[0].dataset.count = "25";
    counters[1].dataset.count = "5";
    counters[2].dataset.count = String(respondents);
    counters[3].dataset.count = String(recommendations);
    const recommendationSuffix = $(".stat-card-feature .stat-suffix");
    if (recommendationSuffix) recommendationSuffix.textContent = `/${respondents}`;

    if (Array.isArray(survey.photos) && survey.photos.length) {
      const gallery = $("#tasting-gallery");
      gallery.replaceChildren(...survey.photos.map((photo) => {
        const figure = makeElement("figure");
        const image = makeElement("img");
        setImage(image, photo.image, photo.alt);
        image.loading = "lazy";
        figure.append(image, makeElement("figcaption", "", photo.caption));
        return figure;
      }));
    }
  }

  function normalizeMediaSource(rawUrl = "") {
    const value = rawUrl.trim();
    if (!value) return { kind: "none", src: "" };
    if (/\.(mp3|m4a|aac|wav|oga)(\?|#|$)/i.test(value)) {
      return { kind: "audio", src: value };
    }
    if (/\.(mp4|webm|ogv|mov)(\?|#|$)/i.test(value)) {
      return { kind: "video", src: value };
    }

    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "https:") return { kind: "fallback", src: value };
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      if (/youtube\.com\/embed\/|facebook\.com\/plugins\/video\.php/i.test(value)) {
        return { kind: "iframe", src: value };
      }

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
      if (host === "drive.google.com") {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (parts[0] === "file" && parts[1] === "d" && parts[2]) {
          return { kind: "iframe", src: `https://drive.google.com/file/d/${encodeURIComponent(parts[2])}/preview` };
        }
      }
      if (["facebook.com", "m.facebook.com", "fb.watch"].includes(host)) {
        return {
          kind: "iframe",
          src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(value)}&show_text=false&width=560`
        };
      }
      return { kind: "fallback", src: value };
    } catch (error) {
      return { kind: "fallback", src: value };
    }
  }

  function appendMediaFallback(url, message) {
    mediaDialogNote.hidden = false;
    mediaDialogNote.replaceChildren(document.createTextNode(`${message} `));
    if (/^https:\/\//i.test(url)) {
      const link = makeElement("a", "", "Open this media in a new tab ↗");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      mediaDialogNote.append(link);
    }
  }

  function renderMediaPlayer(item) {
    mediaDialogPlayer.replaceChildren();
    mediaDialogNote.hidden = true;
    mediaDialogNote.textContent = "";
    const source = normalizeMediaSource(item.videoUrl || item.embedUrl || "");
    if (source.kind === "video") {
      const video = makeElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = source.src;
      mediaDialogPlayer.append(video);
    } else if (source.kind === "audio") {
      const audio = makeElement("audio");
      audio.controls = true;
      audio.preload = "metadata";
      audio.src = source.src;
      mediaDialogPlayer.append(audio);
    } else if (source.kind === "iframe") {
      const frame = makeElement("iframe");
      frame.src = source.src;
      frame.title = item.title || "The Good Leaf Company advertisement";
      frame.allowFullscreen = true;
      frame.loading = "lazy";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      mediaDialogPlayer.append(frame);
    } else if (source.kind === "fallback") {
      appendMediaFallback(source.src, "This link cannot be played here.");
    } else {
      appendMediaFallback("", "The advertisement will play here when its media link is added in the admin editor.");
    }
  }

  function stopMediaPlayer() {
    mediaDialogPlayer.querySelectorAll("video, audio").forEach((player) => player.pause());
    mediaDialogPlayer.querySelectorAll("iframe").forEach((frame) => frame.removeAttribute("src"));
    mediaDialogPlayer.replaceChildren();
  }

  function renderAdvertisements(media) {
    mediaContent = {};
    $("#ads-eyebrow").textContent = media.eyebrow || "A little picture, a little sound";
    $("#ads-title").replaceChildren(
      document.createTextNode(media.titlePrefix || "Our ads tell "),
      makeElement("em", "", media.titleEmphasis || "the story, too.")
    );
    $("#ads-description").textContent = media.description || "Meet our Malunggay Ice Cream through a visual story and a catchy radio spot.";
    const grid = $("#ads-grid");
    const assignedCampaignAnchors = new Set();
    grid.replaceChildren(...media.videos.map((item) => {
      mediaContent[item.id] = item;
      const isFeatured = item.id === media.featuredId;
      const card = makeElement("article", `ad-card reveal${/radio/i.test(item.type) ? " ad-card-radio" : ""}`);
      const campaignAnchor = /radio/i.test(item.type)
        ? "radio-advertisement"
        : /tv|television/i.test(item.type) ? "tv-advertisement" : "";
      if (campaignAnchor && !assignedCampaignAnchors.has(campaignAnchor)) {
        card.id = campaignAnchor;
        assignedCampaignAnchors.add(campaignAnchor);
      }
      const cover = makeElement("div", "ad-cover");
      const image = makeElement("img");
      setImage(image, item.image, item.imageAlt, item.imageFallback);
      image.loading = "lazy";
      const badge = makeElement("span", "", item.type);
      const play = makeElement("button", "play-button", "▶");
      play.type = "button";
      play.dataset.openMedia = item.id;
      play.setAttribute("aria-label", item.ariaLabel || `Play ${item.title}`);
      cover.append(image, badge, play);
      const copy = makeElement("div", "ad-copy");
      copy.append(
        makeElement("p", "eyebrow", isFeatured && media.featuredEyebrow
          ? media.featuredEyebrow
          : `${/radio/i.test(item.type) ? "Listen to" : "Watch"} our ${item.type}`),
        makeElement("h3", "", isFeatured
          ? media.featuredHeadline || item.headline || item.title
          : item.headline || item.title)
      );
      const description = isFeatured ? media.featuredDescription : item.description;
      if (description) copy.append(makeElement("p", "ad-description", description));
      const action = makeElement("button", "text-link");
      action.type = "button";
      action.dataset.openMedia = item.id;
      action.append(
        document.createTextNode(`${/radio/i.test(item.type) ? "Listen to" : "Watch"} the advertisement `),
        makeElement("span", "", "↗")
      );
      action.lastElementChild.setAttribute("aria-hidden", "true");
      copy.append(action);
      card.append(cover, copy);
      return card;
    }));
  }

  function validateData(data) {
    if (
      !data || !data.brand || !data.hero || !data.about || !data.media ||
      !Array.isArray(data.goods) || !data.goods.length ||
      !Array.isArray(data.updates) || !Array.isArray(data.media.videos) ||
      !Array.isArray(data.team && data.team.members)
    ) {
      throw new Error("data.json is missing required landing page content.");
    }
  }

  function renderPage(data) {
    validateData(data);
    renderBrand(data);
    renderHero(data.hero);
    renderAbout(data.about);
    renderDossier(data.dossier);
    renderSwot(data.swot);
    renderMoments(data.updates);
    renderTeam(data.team);
    renderProduct(data.goods[0], data.brand);
    renderSurvey(data.survey || {});
    renderAdvertisements(data.media);
    initializeMotion();
  }

  function initializeMotion() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealItems = $$(".reveal");
    const counters = $$(".counter-number");
    const showCounter = (element) => {
      const target = Number(element.dataset.count) || 0;
      element.textContent = target.toLocaleString();
    };
    if (reducedMotion) {
      revealItems.forEach((element) => element.classList.add("is-visible"));
      counters.forEach(showCounter);
      return;
    }

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      revealItems.forEach((element) => {
        if (element.classList.contains("is-visible")) return;
        window.gsap.fromTo(element, { autoAlpha: 0, y: 18 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
          onComplete: () => element.classList.add("is-visible")
        });
      });
      counters.forEach((element) => {
        const target = Number(element.dataset.count) || 0;
        const counter = { value: 0 };
        window.gsap.to(counter, {
          value: target,
          duration: 1.25,
          ease: "power1.out",
          snap: { value: 1 },
          scrollTrigger: { trigger: element, start: "top 88%", once: true },
          onUpdate: () => { element.textContent = Math.round(counter.value).toLocaleString(); }
        });
      });
      window.ScrollTrigger.refresh();
      return;
    }

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((element) => element.classList.add("is-visible"));
      counters.forEach(showCounter);
      return;
    }
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((element) => revealObserver.observe(element));

    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const target = Number(element.dataset.count) || 0;
        const startedAt = performance.now();
        const duration = 1100;
        const tick = (now) => {
          const progress = Math.min(1, (now - startedAt) / duration);
          const eased = 1 - ((1 - progress) ** 3);
          element.textContent = Math.round(target * eased).toLocaleString();
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.unobserve(element);
      });
    }, { threshold: 0.6 });
    counters.forEach((element) => countObserver.observe(element));
  }

  async function loadPageData() {
    try {
      const response = await fetch(`./data.json?t=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error(`data.json returned HTTP ${response.status}.`);
      renderPage(await response.json());
    } catch (error) {
      console.error("Could not load the landing page content.", error);
      initializeMotion();
    }
  }

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-dossier-toggle]");
    if (!toggle) return;
    const selectedItem = toggle.closest(".dossier-item");
    const open = toggle.getAttribute("aria-expanded") !== "true";
    $$(".dossier-item", $("#dossier-list")).forEach((item) => {
      setDossierItemOpen(item, item === selectedItem && open);
    });
  });

  document.addEventListener("click", (event) => {
    const control = event.target.closest("[data-open-media]");
    if (!control) return;
    const item = mediaContent[control.dataset.openMedia];
    if (!item) return;
    mediaDialogType.textContent = item.type || "The Good Leaf Company";
    mediaDialogTitle.textContent = item.title || "Advertisement";
    renderMediaPlayer(item);
    mediaDialogReturnState = {
      hash: window.location.hash,
      scrollX: window.scrollX,
      scrollY: window.scrollY
    };
    mediaDialog.showModal();
  });

  $(".dialog-close", mediaDialog).addEventListener("click", () => mediaDialog.close());
  mediaDialog.addEventListener("close", () => {
    const returnState = mediaDialogReturnState;
    mediaDialogReturnState = null;
    stopMediaPlayer();
    if (!returnState) return;

    requestAnimationFrame(() => {
      if (window.location.hash !== returnState.hash) {
        window.history.replaceState(
          window.history.state,
          "",
          `${window.location.pathname}${window.location.search}${returnState.hash}`
        );
      }
      window.scrollTo({
        left: returnState.scrollX,
        top: returnState.scrollY,
        behavior: "instant"
      });
    });
  });
  mediaDialog.addEventListener("click", (event) => {
    if (event.target === mediaDialog) mediaDialog.close();
  });

  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    navLinks.classList.toggle("is-open", !expanded);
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

  loadPageData();
})();
