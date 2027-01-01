(function () {
  "use strict";

  var DATA_URL = "./data/links.json";
  var ALLOWED_PROTOCOLS = {
    "https:": true,
    "mailto:": true,
  };
  var SAFE_IMAGE_PATH = /^(\.\/)?assets\/images\/[A-Za-z0-9._/-]+$/;
  var ICON_PATHS = {
    spark: "M12 3.2 13.4 8.6 18.8 10 13.4 11.4 12 16.8 10.6 11.4 5.2 10 10.6 8.6Z",
    globe:
      "M12 4.2a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6Zm0 0c2.2 2.1 3.4 4.8 3.4 7.8S14.2 17.7 12 19.8C9.8 17.7 8.6 15 8.6 12S9.8 6.3 12 4.2ZM4.6 12h14.8",
    instagram:
      "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
    youtube:
      "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
    github:
      "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
    tiktok:
      "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z",
    x: "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z",
    linkedin:
      "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    folder:
      "M4.4 7.2c0-.8.6-1.4 1.4-1.4h3.3l1.4 1.6h7.7c.8 0 1.4.6 1.4 1.4v8.1c0 .8-.6 1.4-1.4 1.4H5.8c-.8 0-1.4-.6-1.4-1.4V7.2Z",
    book: "M6.2 5.2h5.1c.8 0 1.5.4 1.9 1 .4-.6 1.1-1 1.9-1h5.1v12.4h-5.1c-.8 0-1.5.3-1.9.9-.4-.6-1.1-.9-1.9-.9H6.2V5.2Zm6.8 2.2v9.4",
    code: "m8.4 8.2-3.3 3.8 3.3 3.8M15.6 8.2l3.3 3.8-3.3 3.8M13.1 6.8l-2.2 10.4",
    mail: "M4.6 7.2h14.8v9.6H4.6V7.2Zm0 0 7.4 5.3 7.4-5.3",
    link: "M9.4 14.6 14.6 9.4M8.2 12.1 6.6 13.7a3 3 0 0 0 4.2 4.2l1.6-1.6M15.8 11.9l1.6-1.6a3 3 0 0 0-4.2-4.2L11.6 7.7",
    play: "M9.2 7.4v9.2L17 12 9.2 7.4Z",
  };

  var handleEl = document.getElementById("profile-handle");
  var bioEl = document.getElementById("profile-bio");
  var metaEl = document.getElementById("profile-meta");
  var contactEl = document.getElementById("profile-contact");
  var contactLabelEl = document.getElementById("contact-label");
  var contactValueEl = document.getElementById("contact-value");
  var copyContactBtn = document.getElementById("copy-contact");
  var socialNav = document.getElementById("social-nav");
  var socialList = document.getElementById("social-list");
  var shareButton = document.getElementById("share-button");
  var statusEl = document.getElementById("status");
  var sectionsEl = document.getElementById("page-sections");
  var footerEl = document.getElementById("footer-text");
  var toastEl = document.getElementById("toast");
  var toastTimer = 0;
  var contactValue = "";
  var shareUrl = "";
  var sectionIndex = 0;

  function setStatus(message, isError) {
    if (!statusEl) {
      return;
    }

    if (!message) {
      statusEl.hidden = true;
      statusEl.textContent = "";
      statusEl.classList.remove("is-error");
      return;
    }

    statusEl.hidden = false;
    statusEl.textContent = message;
    statusEl.classList.toggle("is-error", Boolean(isError));
  }

  function showToast(message) {
    if (!toastEl) {
      return;
    }

    toastEl.hidden = false;
    toastEl.textContent = message;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
      toastEl.textContent = "";
    }, 2200);
  }

  function asText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function parseSafeUrl(value) {
    var raw = asText(value);
    if (!raw) {
      return null;
    }

    try {
      var parsed = new URL(raw);
      if (!ALLOWED_PROTOCOLS[parsed.protocol]) {
        return null;
      }
      return parsed;
    } catch (error) {
      return null;
    }
  }

  function parseSafeImage(value) {
    var raw = asText(value);
    if (!raw || raw.indexOf("..") !== -1) {
      return "";
    }

    if (SAFE_IMAGE_PATH.test(raw)) {
      return raw;
    }

    var parsed = parseSafeUrl(raw);
    if (parsed && parsed.protocol === "https:") {
      return parsed.href;
    }

    return "";
  }

  function isExternalHttpUrl(parsedUrl) {
    return (
      parsedUrl.protocol === "https:" &&
      parsedUrl.origin !== window.location.origin
    );
  }

  function applyLinkAttrs(anchor, parsedUrl) {
    anchor.href = parsedUrl.href;
    if (isExternalHttpUrl(parsedUrl)) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    } else if (parsedUrl.protocol === "mailto:") {
      anchor.rel = "noopener noreferrer";
    }
  }

  function createSvgIcon(name) {
    var pathData = ICON_PATHS[name] || ICON_PATHS.link;
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");

    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    path.setAttribute("d", pathData);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.7");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");

    if (
      name === "instagram" ||
      name === "youtube" ||
      name === "github" ||
      name === "tiktok" ||
      name === "x" ||
      name === "linkedin" ||
      name === "play" ||
      name === "spark"
    ) {
      path.setAttribute("fill", "currentColor");
      path.setAttribute("stroke", "none");
    }

    svg.appendChild(path);
    return svg;
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(value);
    }

    return new Promise(function (resolve, reject) {
      var field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();

      try {
        if (document.execCommand("copy")) {
          resolve();
        } else {
          reject(new Error("copy-failed"));
        }
      } catch (error) {
        reject(error);
      } finally {
        document.body.removeChild(field);
      }
    });
  }

  function renderMeta(items) {
    if (!metaEl) {
      return;
    }

    metaEl.replaceChildren();

    if (!Array.isArray(items) || items.length === 0) {
      metaEl.hidden = true;
      return;
    }

    metaEl.hidden = false;

    items.forEach(function (item, index) {
      if (!item || typeof item !== "object") {
        return;
      }

      var label = asText(item.label);
      if (!label) {
        return;
      }

      if (index > 0 && metaEl.childNodes.length > 0) {
        var sep = document.createElement("span");
        sep.className = "meta-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "·";
        metaEl.appendChild(sep);
      }

      var wrap = document.createElement("span");
      wrap.className = "meta-item";

      var iconName = asText(item.icon);
      if (iconName) {
        var icon = createSvgIcon(iconName);
        icon.classList.add("meta-icon");
        wrap.appendChild(icon);
      }

      var parsedUrl = parseSafeUrl(item.url);
      if (parsedUrl) {
        var link = document.createElement("a");
        applyLinkAttrs(link, parsedUrl);
        link.textContent = label;
        wrap.appendChild(link);
      } else {
        var text = document.createElement("span");
        text.textContent = label;
        wrap.appendChild(text);
      }

      metaEl.appendChild(wrap);
    });
  }

  function renderContact(contact) {
    if (!contactEl || !contactLabelEl || !contactValueEl || !copyContactBtn) {
      return;
    }

    var data = contact && typeof contact === "object" ? contact : {};
    var label = asText(data.label);
    var value = asText(data.value);

    contactValue = value;
    contactEl.hidden = !value;
    contactLabelEl.textContent = label;
    contactLabelEl.hidden = !label;
    contactValueEl.textContent = value;
    copyContactBtn.hidden = !value;
  }

  function renderSocials(socials) {
    if (!socialNav || !socialList) {
      return;
    }

    socialList.replaceChildren();

    if (!Array.isArray(socials)) {
      socialNav.hidden = true;
      return;
    }

    var rendered = 0;
    socials.forEach(function (social) {
      if (!social || typeof social !== "object") {
        return;
      }

      var parsedUrl = parseSafeUrl(social.url);
      var label = asText(social.label) || asText(social.name);
      if (!parsedUrl || !label) {
        return;
      }

      var item = document.createElement("li");
      var anchor = document.createElement("a");
      anchor.className = "social-link";
      applyLinkAttrs(anchor, parsedUrl);
      anchor.setAttribute("aria-label", label);
      anchor.appendChild(createSvgIcon(asText(social.icon)));
      item.appendChild(anchor);
      socialList.appendChild(item);
      rendered += 1;
    });

    socialNav.hidden = rendered === 0;
  }

  function renderProfile(profile) {
    var data = profile && typeof profile === "object" ? profile : {};
    var handle = asText(data.handle) || "@techwithcamila";

    if (handleEl) {
      handleEl.textContent = handle;
    }

    if (bioEl) {
      var bio = asText(data.bio);
      bioEl.textContent = bio;
      bioEl.hidden = !bio;
    }

    renderMeta(data.meta);
    renderContact(data.contact);

    var parsedShare = parseSafeUrl(data.shareUrl);
    shareUrl = parsedShare ? parsedShare.href : window.location.href;
    document.title = handle + " · Link na bio";
  }

  function formatIndex(value) {
    return String(value).padStart(2, "0");
  }

  function createSectionTitle(title) {
    var heading = document.createElement("h2");
    var index = document.createElement("span");
    var name = document.createElement("span");

    sectionIndex += 1;
    heading.className = "section-title";
    index.className = "section-index";
    index.textContent = formatIndex(sectionIndex);
    name.className = "section-name";
    name.textContent = title;

    heading.appendChild(index);
    heading.appendChild(name);
    return heading;
  }

  function createHighlight(highlight) {
    if (!highlight || typeof highlight !== "object") {
      return null;
    }

    var title = asText(highlight.title);
    var parsedUrl = parseSafeUrl(highlight.url);
    if (!title || !parsedUrl) {
      return null;
    }

    var section = document.createElement("section");
    var card = document.createElement("a");
    var media = document.createElement("div");
    var copy = document.createElement("div");
    var titleEl = document.createElement("p");
    var sectionTitle = asText(highlight.section) || "em andamento";

    section.className = "page-section";
    section.appendChild(createSectionTitle(sectionTitle));

    card.className = "highlight-card";
    applyLinkAttrs(card, parsedUrl);

    media.className = "highlight-media";
    var imageSrc = parseSafeImage(highlight.image);
    if (imageSrc) {
      var image = document.createElement("img");
      image.src = imageSrc;
      image.alt = "";
      image.addEventListener("error", function () {
        image.remove();
        media.appendChild(createHighlightPlaceholder());
      });
      media.appendChild(image);
    } else {
      media.appendChild(createHighlightPlaceholder());
    }

    copy.className = "highlight-copy";
    titleEl.className = "highlight-title";
    titleEl.textContent = title;
    copy.appendChild(titleEl);

    var description = asText(highlight.description);
    if (description) {
      var descriptionEl = document.createElement("p");
      descriptionEl.className = "highlight-description";
      descriptionEl.textContent = description;
      copy.appendChild(descriptionEl);
    }

    var badge = asText(highlight.badge);
    var meta = asText(highlight.meta);
    var actionLabel = asText(highlight.actionLabel);
    if (badge || meta || actionLabel) {
      var metaRow = document.createElement("p");
      metaRow.className = "highlight-meta";

      function appendMetaPart(node) {
        if (metaRow.childNodes.length > 0) {
          var sep = document.createElement("span");
          sep.setAttribute("aria-hidden", "true");
          sep.textContent = "·";
          metaRow.appendChild(sep);
        }
        metaRow.appendChild(node);
      }

      if (badge) {
        var badgeEl = document.createElement("span");
        badgeEl.className = "highlight-badge";
        badgeEl.textContent = badge;
        appendMetaPart(badgeEl);
      }

      if (meta) {
        var metaElText = document.createElement("span");
        metaElText.textContent = meta;
        appendMetaPart(metaElText);
      }

      if (actionLabel) {
        var actionEl = document.createElement("span");
        actionEl.textContent = actionLabel;
        appendMetaPart(actionEl);
      }

      copy.appendChild(metaRow);
    }

    card.appendChild(media);
    card.appendChild(copy);
    section.appendChild(card);
    return section;
  }

  function createHighlightPlaceholder() {
    var placeholder = document.createElement("div");
    placeholder.className = "highlight-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    return placeholder;
  }

  function createLinkItem(link, index) {
    if (!link || typeof link !== "object") {
      return null;
    }

    var title = asText(link.title);
    var parsedUrl = parseSafeUrl(link.url);
    if (!title || !parsedUrl) {
      return null;
    }

    var item = document.createElement("li");
    var anchor = document.createElement("a");
    var indexEl = document.createElement("span");
    var iconWrap = document.createElement("span");
    var copy = document.createElement("span");
    var titleEl = document.createElement("span");
    var arrow = document.createElement("span");

    anchor.className = "link-card";
    applyLinkAttrs(anchor, parsedUrl);

    indexEl.className = "link-index";
    indexEl.textContent = formatIndex(index);

    iconWrap.className = "link-icon";
    iconWrap.appendChild(createSvgIcon(asText(link.icon)));

    copy.className = "link-copy";
    titleEl.className = "link-title";
    titleEl.textContent = title;
    copy.appendChild(titleEl);

    var subtitle = asText(link.subtitle);
    if (subtitle) {
      var subtitleEl = document.createElement("span");
      subtitleEl.className = "link-subtitle";
      subtitleEl.textContent = subtitle;
      copy.appendChild(subtitleEl);
    }

    arrow.className = "link-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";

    anchor.appendChild(indexEl);
    anchor.appendChild(iconWrap);
    anchor.appendChild(copy);
    anchor.appendChild(arrow);
    item.appendChild(anchor);
    return item;
  }

  function renderSections(sections) {
    var rendered = 0;

    if (!Array.isArray(sections)) {
      return 0;
    }

    sections.forEach(function (sectionData) {
      if (!sectionData || typeof sectionData !== "object") {
        return;
      }

      var title = asText(sectionData.title);
      if (!title || !Array.isArray(sectionData.links)) {
        return;
      }

      var section = document.createElement("section");
      var list = document.createElement("ul");
      var count = 0;

      section.className = "page-section";
      list.className = "link-list";

      sectionData.links.forEach(function (link) {
        var item = createLinkItem(link, count + 1);
        if (item) {
          list.appendChild(item);
          count += 1;
        }
      });

      if (count === 0) {
        return;
      }

      section.appendChild(createSectionTitle(title));
      section.appendChild(list);
      sectionsEl.appendChild(section);
      rendered += count;
    });

    return rendered;
  }

  function showError() {
    if (sectionsEl) {
      sectionsEl.replaceChildren();
    }
    setStatus(
      "Não foi possível carregar os links agora. Tente recarregar a página em instantes.",
      true
    );
  }

  function bindActions() {
    if (shareButton) {
      shareButton.addEventListener("click", function () {
        var url = shareUrl || window.location.href;
        var payload = {
          title: document.title,
          url: url,
        };

        if (navigator.share) {
          navigator.share(payload).catch(function (error) {
            if (error && error.name === "AbortError") {
              return;
            }
            copyText(url)
              .then(function () {
                showToast("Link da página copiado.");
              })
              .catch(function () {
                showToast("Não foi possível compartilhar agora.");
              });
          });
          return;
        }

        copyText(url)
          .then(function () {
            showToast("Link da página copiado.");
          })
          .catch(function () {
            showToast("Não foi possível copiar o link.");
          });
      });
    }

    if (copyContactBtn) {
      copyContactBtn.addEventListener("click", function () {
        if (!contactValue) {
          return;
        }

        copyText(contactValue)
          .then(function () {
            copyContactBtn.textContent = "copiado";
            showToast("E-mail de contato copiado.");
            window.setTimeout(function () {
              copyContactBtn.textContent = "copiar";
            }, 1800);
          })
          .catch(function () {
            showToast("Não foi possível copiar o contato.");
          });
      });
    }
  }

  function loadPage() {
    setStatus("Carregando links…", false);

    fetch(DATA_URL, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Falha ao buscar os dados.");
        }
        return response.json();
      })
      .then(function (data) {
        if (!data || typeof data !== "object") {
          throw new Error("Dados inválidos.");
        }

        renderProfile(data.profile);
        renderSocials(data.socials);

        sectionIndex = 0;

        if (sectionsEl) {
          sectionsEl.replaceChildren();
        }

        var highlightSection = createHighlight(data.highlight);
        if (highlightSection && sectionsEl) {
          sectionsEl.appendChild(highlightSection);
        }

        var count = renderSections(data.sections);
        if (!highlightSection && count === 0) {
          showError();
          return;
        }

        if (footerEl) {
          footerEl.textContent = asText(data.footer) || "@techwithcamila • 2027";
        }

        setStatus("", false);
      })
      .catch(function () {
        showError();
      });
  }

  bindActions();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadPage);
  } else {
    loadPage();
  }
})();
