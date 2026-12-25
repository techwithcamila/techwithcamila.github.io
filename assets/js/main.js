(function () {
  "use strict";

  var DATA_URL = "./data/links.json";
  var ALLOWED_PROTOCOLS = {
    "https:": true,
    "http:": true,
    "mailto:": true,
  };
  var SAFE_IMAGE_PATH = /^(\.\/)?assets\/images\/[A-Za-z0-9._/-]+$/;
  var ICON_PATHS = {
    spark: "M12 3.2 13.4 8.6 18.8 10 13.4 11.4 12 16.8 10.6 11.4 5.2 10 10.6 8.6Z",
    globe:
      "M12 4.2a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6Zm0 0c2.2 2.1 3.4 4.8 3.4 7.8S14.2 17.7 12 19.8C9.8 17.7 8.6 15 8.6 12S9.8 6.3 12 4.2ZM4.6 12h14.8",
    instagram:
      "M8.2 4.5h7.6A3.7 3.7 0 0 1 19.5 8.2v7.6a3.7 3.7 0 0 1-3.7 3.7H8.2A3.7 3.7 0 0 1 4.5 15.8V8.2A3.7 3.7 0 0 1 8.2 4.5Zm3.8 3.3a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4Zm5.05.85a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
    youtube:
      "M4.6 8.1c.2-1.3 1.2-2.2 2.5-2.4 1.6-.2 3.3-.3 4.9-.3s3.3.1 4.9.3c1.3.2 2.3 1.1 2.5 2.4.2 1.2.3 2.5.3 3.9s-.1 2.7-.3 3.9c-.2 1.3-1.2 2.2-2.5 2.4-1.6.2-3.3.3-4.9.3s-3.3-.1-4.9-.3c-1.3-.2-2.3-1.1-2.5-2.4C4.4 14.7 4.3 13.4 4.3 12s.1-2.7.3-3.9Zm5.5 1.7v4.4L14.4 12 10.1 9.8Z",
    github:
      "M12 3.8a8.2 8.2 0 0 0-2.6 16c.4.1.6-.2.6-.4v-1.5c-2.3.5-2.8-1-2.8-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.2 1.9.9 2.3.7.1-.5.3-.9.5-1.1-1.8-.2-3.8-.9-3.8-4.1 0-.9.3-1.6.8-2.2-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.5 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.2 0 3.2-1.9 3.9-3.8 4.1.3.3.6.8.6 1.6v2.3c0 .2.2.5.6.4A8.2 8.2 0 0 0 12 3.8Z",
    tiktok:
      "M14.2 4.4c.4 2.3 1.8 3.8 4 4.1v2.5c-1.4 0-2.7-.4-3.8-1.2v5.5a5.3 5.3 0 1 1-5.3-5.3c.3 0 .6 0 .9.1v2.6a2.7 2.7 0 1 0 1.9 2.6V4.4h2.3Z",
    folder:
      "M4.4 7.2c0-.8.6-1.4 1.4-1.4h3.3l1.4 1.6h7.7c.8 0 1.4.6 1.4 1.4v8.1c0 .8-.6 1.4-1.4 1.4H5.8c-.8 0-1.4-.6-1.4-1.4V7.2Z",
    book: "M6.2 5.2h5.1c.8 0 1.5.4 1.9 1 .4-.6 1.1-1 1.9-1h5.1v12.4h-5.1c-.8 0-1.5.3-1.9.9-.4-.6-1.1-.9-1.9-.9H6.2V5.2Zm6.8 2.2v9.4",
    code: "m8.4 8.2-3.3 3.8 3.3 3.8M15.6 8.2l3.3 3.8-3.3 3.8M13.1 6.8l-2.2 10.4",
    mail: "M4.6 7.2h14.8v9.6H4.6V7.2Zm0 0 7.4 5.3 7.4-5.3",
    link: "M9.4 14.6 14.6 9.4M8.2 12.1 6.6 13.7a3 3 0 0 0 4.2 4.2l1.6-1.6M15.8 11.9l1.6-1.6a3 3 0 0 0-4.2-4.2L11.6 7.7",
    play: "M9.2 7.4v9.2L17 12 9.2 7.4Z",
  };

  var handleEl = document.getElementById("profile-handle");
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
  var monogramEl = document.querySelector(".monogram");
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
    if (parsed && (parsed.protocol === "https:" || parsed.protocol === "http:")) {
      return parsed.href;
    }

    return "";
  }

  function isExternalHttpUrl(parsedUrl) {
    return (
      (parsedUrl.protocol === "https:" || parsedUrl.protocol === "http:") &&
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

    if (name === "youtube" || name === "github" || name === "tiktok" || name === "play" || name === "spark") {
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
      var name = document.createElement("span");
      anchor.className = "social-link";
      applyLinkAttrs(anchor, parsedUrl);
      anchor.setAttribute("aria-label", label);
      anchor.appendChild(createSvgIcon(asText(social.icon)));
      name.textContent = asText(social.name) || label;
      anchor.appendChild(name);
      item.appendChild(anchor);
      socialList.appendChild(item);
      rendered += 1;
    });

    socialNav.hidden = rendered === 0;
  }

  function renderProfile(profile) {
    var data = profile && typeof profile === "object" ? profile : {};
    var handle = asText(data.handle) || "@techwithcamila";
    var monogram = asText(data.monogram) || "tc";

    if (handleEl) {
      handleEl.textContent = handle;
    }

    if (monogramEl) {
      monogramEl.textContent = monogram.slice(0, 3);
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
    var kicker = document.createElement("p");
    kicker.className = "highlight-kicker";
    kicker.textContent = "destaque principal";
    copy.appendChild(kicker);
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
    var shapeA = document.createElement("span");
    var shapeB = document.createElement("span");
    var shapeC = document.createElement("span");
    var mark = document.createElement("span");

    placeholder.className = "highlight-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    shapeA.className = "highlight-shape highlight-shape-a";
    shapeB.className = "highlight-shape highlight-shape-b";
    shapeC.className = "highlight-shape highlight-shape-c";
    mark.className = "highlight-mark";
    mark.textContent = "estudo em curso";

    placeholder.appendChild(shapeA);
    placeholder.appendChild(shapeB);
    placeholder.appendChild(shapeC);
    placeholder.appendChild(mark);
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
            showToast("Contato de exemplo copiado.");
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
          footerEl.textContent = asText(data.footer) || "@techwithcamila • 2026";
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
