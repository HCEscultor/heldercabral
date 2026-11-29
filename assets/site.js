(async function () {
  const text = (selector, value) => {
    const el = document.querySelector(selector);
    if (el && value !== undefined) el.textContent = value;
  };
  const image = (el, src, alt) => {
    if (!el || !src) return;
    el.src = src;
    if (alt) el.alt = alt;
  };
  try {
    const [siteResponse, worksResponse] = await Promise.all([
      fetch('content/site.json'),
      fetch('content/works.json')
    ]);
    if (!siteResponse.ok || !worksResponse.ok) throw new Error('Content unavailable');
    const site = await siteResponse.json();
    const works = await worksResponse.json();

    const hero = document.querySelector('.hero');
    if (hero && site.heroImage) {
      hero.style.backgroundImage = 'linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.45)),url("' + site.heroImage + '")';
    }
    text('.small', site.countryLabel);
    const heading = document.querySelector('.hero h1');
    if (heading) heading.innerHTML = site.name || '';
    text('.sub', site.profession);
    text('.intro h2', site.introTitle);
    text('.intro p', site.introText);
    image(document.querySelector('.about img'), site.aboutImage, 'Portrait of the artist');
    text('.about h2', site.aboutTitle);
    text('.about p', site.aboutText);
    text('footer h2', site.footerName);
    const footer = document.querySelectorAll('footer p');
    if (footer[0]) footer[0].textContent = site.footerLine1 || '';
    if (footer[1]) footer[1].textContent = site.footerLine2 || '';

    const grid = document.querySelector('.grid');
    if (grid && Array.isArray(works)) {
      grid.replaceChildren();
      works.forEach((work) => {
        const article = document.createElement('article');
        const img = document.createElement('img');
        img.src = work.image || '';
        img.alt = work.title || 'Sculpture';
        const title = document.createElement('h3');
        title.textContent = work.title || '';
        article.append(img, title);
        grid.append(article);
      });
    }
  } catch (error) {
    console.error('Could not load editable site content:', error);
  }
})();