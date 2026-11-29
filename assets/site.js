(async function () {
  const text = (selector, value) => {
    const el = document.querySelector(selector);
    if (el && value !== undefined) el.textContent = value;
  };
  const resolveImage = (src) => {
    if (!src) return "";
    try { return new URL(src, document.baseURI).href; }
    catch (_) { return src; }
  };
  const setImageSafely = (el, src, alt) => {
    if (!el || !src) return;
    const nextSrc = resolveImage(src);
    const probe = new Image();
    probe.onload = () => { el.src = nextSrc; if (alt) el.alt = alt; };
    probe.onerror = () => console.warn("Image not found; keeping existing image:", nextSrc);
    probe.src = nextSrc;
  };
  const setupFilters = (works) => {
    const grid = document.querySelector(".grid");
    const filters = document.querySelector(".workFilters");
    if (!grid || !filters || !Array.isArray(works)) return;
    const categories = ["Pedra", "Madeira", "Assemblage", "Figura Humana", "Cenografia"];
    const unclassified = works.some(work => !work.category);
    if (unclassified) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.category = "uncategorized";
      button.textContent = "Sem categoria";
      button.setAttribute("aria-pressed", "false");
      filters.append(button);
    }
    const render = async (selected) => {
      const matching = selected === "all" ? works :
        selected === "uncategorized" ? works.filter(work => !work.category) :
        works.filter(work => work.category === selected);
      const articles = await Promise.all(matching.map(work => new Promise(resolve => {
        const src = resolveImage(work.image);
        const probe = new Image();
        probe.onload = () => {
          const article = document.createElement("article");
          const img = document.createElement("img");
          img.src = src;
          img.alt = work.title || "Sculpture";
          const title = document.createElement("h3");
          title.textContent = work.title || "";
          article.append(img, title);
          resolve(article);
        };
        probe.onerror = () => resolve(null);
        probe.src = src;
      })));
      const valid = articles.filter(Boolean);
      if (valid.length === matching.length) {
        grid.replaceChildren(...valid);
        if (!valid.length) {
          const empty = document.createElement("p");
          empty.className = "emptyWorks";
          empty.textContent = "Ainda não existem trabalhos nesta categoria.";
          grid.append(empty);
        }
      } else {
        console.warn("Keeping the existing gallery because one or more images failed to load.");
      }
    };
    filters.addEventListener("click", event => {
      const button = event.target.closest("button[data-category]");
      if (!button) return;
      filters.querySelectorAll("button").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      render(button.dataset.category);
    });
    render("all");
  };
  try {
    const base = new URL(".", document.baseURI);
    const [siteResponse, worksResponse] = await Promise.all([
      fetch(new URL("content/site.json", base)),
      fetch(new URL("content/works.json", base))
    ]);
    if (!siteResponse.ok || !worksResponse.ok) throw new Error("Content unavailable");
    const site = await siteResponse.json();
    const works = await worksResponse.json();

    const hero = document.querySelector(".hero");
    if (hero && site.heroImage) {
      const next = resolveImage(site.heroImage);
      const probe = new Image();
      probe.onload = () => {
        hero.style.backgroundImage = 'linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.45)),url("' + next + '")';
      };
      probe.onerror = () => console.warn("Hero image unavailable; keeping original background:", next);
      probe.src = next;
    }
    text(".small", site.countryLabel);
    const heading = document.querySelector(".hero h1");
    if (heading) heading.innerHTML = site.name || "";
    text(".sub", site.profession);
    text(".intro h2", site.introTitle);
    text(".intro p", site.introText);
    setImageSafely(document.querySelector(".about img"), site.aboutImage, "Portrait of the artist");
    text(".about h2", site.aboutTitle);
    text(".about p", site.aboutText);
    text("footer h2", site.footerName);
    const footer = document.querySelectorAll("footer p");
    if (footer[0]) footer[0].textContent = site.footerLine1 || "";
    if (footer[1]) footer[1].textContent = site.footerLine2 || "";
    setupFilters(works);
  } catch (error) {
    console.error("Could not load editable site content; keeping original page:", error);
  }
})();