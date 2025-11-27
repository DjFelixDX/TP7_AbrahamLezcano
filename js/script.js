document.addEventListener('DOMContentLoaded', () => {
  const navToggles = document.querySelectorAll('.nav-toggle');
  const mainNavs = document.querySelectorAll('.main-nav');

  function setInitialNavState() {
    const mobile = window.innerWidth <= 680;
    mainNavs.forEach(nav => {
      if (mobile) {
        nav.setAttribute('aria-hidden', 'true');
      } else {
        nav.setAttribute('aria-hidden', 'false');
      }
    });
    navToggles.forEach(btn => {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  setInitialNavState();

  navToggles.forEach(btn => {
    const header = btn.closest('header');
    const nav = header ? header.querySelector('.main-nav') : null;

    btn.addEventListener('click', (e) => {
      if (!nav) return;
      const currentlyHidden = nav.getAttribute('aria-hidden') === 'true';
      const newHidden = !currentlyHidden;
      nav.setAttribute('aria-hidden', String(newHidden));
      btn.setAttribute('aria-expanded', String(!newHidden));
      if (!newHidden) {
        nav.querySelectorAll('.dropdown').forEach(dd => dd.style.display = '');
      }
    });
  });

  document.querySelectorAll('.has-dropdown > a').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 680) {
        e.preventDefault();
        const parent = link.parentElement;
        const dd = parent.querySelector('.dropdown');
        if (dd) {
          const isOpen = dd.getAttribute('data-open') === 'true';
          dd.setAttribute('data-open', isOpen ? 'false' : 'true');
          dd.style.display = isOpen ? 'none' : 'block';
        }
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (window.innerWidth > 680) return;
    const insideDropdown = e.target.closest('.has-dropdown');
    if (!insideDropdown) {
      document.querySelectorAll('.dropdown').forEach(dd => {
        dd.setAttribute('data-open', 'false');
        dd.style.display = 'none';
      });
    }
  });

  const STORAGE_KEY = 'proyecto_like_data_v1';
  let store = {};

  function loadStore(){
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      store = raw ? JSON.parse(raw) : {};
    } catch(err){
      store = {};
    }
  }

  function saveStore(){
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch(err){}
  }

  function ensureItem(id){
    if (!store[id]) {
      store[id] = {count:0, liked:false};
    }
  }

  function initLikeButtons(){
    loadStore();
    document.querySelectorAll('.like-btn').forEach(btn => {
      const id = btn.getAttribute('data-id');
      if (!id) return;
      ensureItem(id);
      const data = store[id];
      const countEl = btn.querySelector('.count');
      if (countEl) countEl.textContent = data.count;
      if (data.liked) {
        btn.classList.add('liked');
        btn.setAttribute('aria-pressed','true');
      } else {
        btn.classList.remove('liked');
        btn.setAttribute('aria-pressed','false');
      }

      btn.addEventListener('click', () => {
        ensureItem(id);
        const info = store[id];
        if (info.liked) {
          info.liked = false;
          info.count = Math.max(0, info.count - 1);
        } else {
          info.liked = true;
          info.count = info.count + 1;
        }
        if (countEl) countEl.textContent = info.count;
        btn.classList.toggle('liked', info.liked);
        btn.setAttribute('aria-pressed', String(info.liked));
        saveStore();
      });
    });
    saveStore();
  }

  initLikeButtons();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setInitialNavState();
      document.querySelectorAll('.dropdown').forEach(dd => {
        dd.style.display = '';
        dd.setAttribute('data-open', 'false');
      });
    }, 120);
  });
});