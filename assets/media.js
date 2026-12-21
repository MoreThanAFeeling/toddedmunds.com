(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const types = {
    poster: { files: ['poster.b64'], mime: 'image/jpeg', name:'stairwell-elevator-poster.jpg' },
    video: { files: ['video0.b64','video1.b64','video2.b64'], mime:'video/mp4', name:'stairwell-elevator-how-it-works.mp4' },
    pdf: { files: ['pdf0.b64','pdf1.b64','pdf2.b64','pdf3.b64'], mime:'application/pdf', name:'stairwell-elevator-executive-overview.pdf' }
  };
  async function prepare(key) {
    const spec = types[key];
    const links = [...document.querySelectorAll('[data-media-link="'+key+'"]')];
    const targets = [...document.querySelectorAll('[data-media="'+key+'"]')];
    if (!links.length && !targets.length && !(key==='poster' && document.querySelector('[data-poster=poster]'))) return;
    links.forEach(a => { a.setAttribute('aria-disabled','true'); a.addEventListener('click', event => {
      if (a.getAttribute('aria-disabled') === 'true') event.preventDefault();
    }); });
    try {
      const chunks = await Promise.all(spec.files.map(async file => {
        const response = await fetch(new URL(file,base));
        if (!response.ok) throw new Error('Media file unavailable');
        const raw = atob((await response.text()).replace(/\s/g,''));
        return Uint8Array.from(raw, c => c.charCodeAt(0));
      }));
      const url = URL.createObjectURL(new Blob(chunks,{type:spec.mime}));
      links.forEach(a => {
        a.href=url;
        if (a.hasAttribute('download')) a.download=spec.name;
        a.removeAttribute('aria-disabled');
      });
      targets.forEach(el => {
        if (el.tagName === 'VIDEO' && key === 'poster') el.poster=url;
        else el.src=url;
      });
      if (key === 'poster') document.querySelectorAll('[data-poster="poster"]').forEach(el => el.poster=url);
    } catch (error) {
      console.error('Could not load '+key,error);
      links.forEach(a => {a.textContent='Media temporarily unavailable';});
    }
  }
  Object.keys(types).forEach(prepare);
})();
