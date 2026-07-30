(function () {

  // Image data: real animal & nature photography served by keyword.
  // ?lock=n keeps each slot pointed at one stable photo.
  const photos = [
    { src: "https://loremflickr.com/900/700/lion,savanna?lock=101", title: "Golden-maned Lion", category: "wildlife" },
    { src: "https://loremflickr.com/900/700/elephant,herd?lock=102", title: "Wandering Elephant", category: "wildlife" },
    { src: "https://loremflickr.com/900/700/arcticfox,snow?lock=103", title: "Arctic Fox", category: "wildlife" },
    { src: "https://loremflickr.com/900/700/owl,forest?lock=104", title: "Snowy Owl", category: "wildlife" },
    { src: "https://loremflickr.com/900/700/hummingbird,flower?lock=105", title: "Hummingbird in Flight", category: "wildlife" },
    { src: "https://loremflickr.com/900/700/misty,forest?lock=106", title: "Misty Forest", category: "nature" },
    { src: "https://loremflickr.com/900/700/waterfall,jungle?lock=107", title: "Cascading Waterfall", category: "nature" },
    { src: "https://loremflickr.com/900/700/mountain,alps?lock=108", title: "Alpine Peaks", category: "nature" },
    { src: "https://loremflickr.com/900/700/ocean,turquoise?lock=109", title: "Turquoise Ocean", category: "nature" },
    { src: "https://loremflickr.com/900/700/coralreef,underwater?lock=110", title: "Coral Reef", category: "nature" },
  ];

  const galleryEl = document.getElementById('gallery');
  const filterBtns = document.querySelectorAll('.filter-btn');

  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbTitle = document.getElementById('lbTitle');
  const lbCount = document.getElementById('lbCount');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const lbBackdrop = document.getElementById('lightboxBackdrop');

  let activeFilter = 'all';
  let currentIndex = 0; // index within the currently visible (filtered) set

  function visiblePhotos() {
    return activeFilter === 'all'
      ? photos
      : photos.filter(p => p.category === activeFilter);
  }

  function renderGallery() {
    galleryEl.innerHTML = '';
    photos.forEach((photo, i) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.dataset.category = photo.category;
      card.dataset.index = i;

      if (activeFilter !== 'all' && photo.category !== activeFilter) {
        card.classList.add('hidden');
      }

      card.innerHTML = `
        <img src="${photo.src}" alt="${photo.title}" loading="lazy">
        <div class="card-info">
          <span class="card-title">${photo.title}</span><br>
          <span class="card-tag">${photo.category}</span>
        </div>
      `;

      card.addEventListener('click', () => openLightbox(photo));
      galleryEl.appendChild(card);
    });
  }

  function setFilter(filter) {
    activeFilter = filter;
    filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    document.querySelectorAll('.card').forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !show);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  function openLightbox(photo) {
    const set = visiblePhotos();
    currentIndex = set.findIndex(p => p.src === photo.src);
    updateLightbox(set);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function updateLightbox(set) {
    const photo = set[currentIndex];
    lbImage.src = photo.src;
    lbImage.alt = photo.title;
    lbTitle.textContent = photo.title;
    lbCount.textContent = `${currentIndex + 1} / ${set.length}`;
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function stepLightbox(delta) {
    const set = visiblePhotos();
    currentIndex = (currentIndex + delta + set.length) % set.length;
    updateLightbox(set);
  }

  lbClose.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => stepLightbox(-1));
  lbNext.addEventListener('click', () => stepLightbox(1));

  window.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
  });

  renderGallery();
})();
