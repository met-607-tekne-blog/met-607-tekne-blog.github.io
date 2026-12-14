/* ==========================================================================
   Tarih & Dijital — Ağ Günlüğü Etkileşim Betiği
   ========================================================================== */
(function () {
  "use strict";

  const THEME_KEY = "dijital-tarih-blog-theme";
  const COMMENTS_KEY = "dijital-tarih-blog-comments-v1";

  /* ------------------------------------------------------------------------
     1. Tema Yönetimi (Açık / Koyu Tema + localStorage + sistem tercihi)
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeLabel = document.getElementById("themeLabel");
  const themeIcon = document.getElementById("themeIcon");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      const isDark = theme === "dark";
      themeBtn.setAttribute("aria-pressed", String(isDark));
      if (themeLabel) {
        themeLabel.textContent = isDark ? "Açık Tema" : "Koyu Tema";
      }
      if (themeIcon) {
        themeIcon.innerHTML = isDark
          ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
          : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      }
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (_) {
      saved = null;
    }
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (_) {
        /* Depolama kapalıysa sessizce devam et */
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Yazdır / PDF Butonu
     ------------------------------------------------------------------------ */
  const printBtn = document.getElementById("printBtn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  /* ------------------------------------------------------------------------
     3. Okuma İlerleme Çubuğu
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("readingProgress");

  function updateReadingProgress() {
    if (!progressBar) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = percent.toFixed(1) + "%";
  }

  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);

  /* ------------------------------------------------------------------------
     4. Üst Menü Aktif Bölüm Takibi — IntersectionObserver
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".header-nav a[href^='#']"));
  const sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", match);
      if (match) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-18% 0px -68% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     5. Grafik Giriş Animasyonları (Çubuk Grafik + SVG Halka Grafik)
     ------------------------------------------------------------------------ */
  const barFills = Array.from(document.querySelectorAll(".bar-fill[data-width]"));
  const donutOnline = document.getElementById("donutOnline");
  const donutPending = document.getElementById("donutPending");

  function animateBars() {
    barFills.forEach(function (bar) {
      bar.style.width = bar.getAttribute("data-width") + "%";
    });
  }

  function animateDonut() {
    if (!donutOnline || !donutPending) return;
    const radius = 84;
    const circumference = 2 * Math.PI * radius; // ~527.79
    const onlineFraction = 0.75;
    const pendingFraction = 0.25;

    donutOnline.style.strokeDasharray = circumference.toFixed(2);
    donutOnline.style.strokeDashoffset = (circumference * (1 - onlineFraction)).toFixed(2);

    donutPending.style.strokeDasharray =
      (circumference * pendingFraction).toFixed(2) + " " + circumference.toFixed(2);
    donutPending.style.strokeDashoffset = (-circumference * onlineFraction).toFixed(2);
  }

  const chartsSection = document.getElementById("veriler");
  if ("IntersectionObserver" in window && chartsSection) {
    const chartObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateBars();
            animateDonut();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    chartObserver.observe(chartsSection);
  } else {
    animateBars();
    animateDonut();
  }

  /* ------------------------------------------------------------------------
     6. Etkileşimli GZFT (SWOT) Filtreleme
     ------------------------------------------------------------------------ */
  const swotButtons = Array.from(document.querySelectorAll(".filter-btn[data-swot-filter]"));
  const swotCards = Array.from(document.querySelectorAll(".swot-card[data-swot-group]"));

  swotButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.getAttribute("data-swot-filter");
      swotButtons.forEach(function (b) {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });

      swotCards.forEach(function (card) {
        const group = card.getAttribute("data-swot-group");
        const show = filter === "all" || group === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Okuyucu Yorumları (localStorage Destekli, XSS Korumalı)
     ------------------------------------------------------------------------ */
  const commentForm = document.getElementById("commentForm");
  const commentName = document.getElementById("commentName");
  const commentRole = document.getElementById("commentRole");
  const commentText = document.getElementById("commentText");
  const commentStatus = document.getElementById("commentStatus");
  const commentsList = document.getElementById("commentsList");

  const defaultComments = [
    {
      name: "Elif Yılmaz",
      role: "9. Sınıf Öğrencisi",
      date: "Örnek Değerlendirme",
      text: "Devlet Arşivleri ve TÜYEK verilerinin grafiklerle gösterilmesi konuyu çok somutlaştırmış. Özellikle GZFT analizindeki filtreleme özelliği sunumda çok işe yarıyor."
    },
    {
      name: "Tarih Öğretmeni Değerlendirmesi",
      role: "Öğretmen",
      date: "Örnek Değerlendirme",
      text: "Ders kitabının 59. sayfasındaki temel kavramlar, Mektup Cumhuriyeti ve Kültür Envanteri örnekleri akademik kaynakçayla dengeli biçimde birleştirilmiş."
    }
  ];

  function loadComments() {
    try {
      const raw = localStorage.getItem(COMMENTS_KEY);
      if (!raw) return defaultComments.slice();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultComments.slice();
    } catch (_) {
      return defaultComments.slice();
    }
  }

  function saveComments(items) {
    try {
      localStorage.setItem(COMMENTS_KEY, JSON.stringify(items));
    } catch (_) {
      /* Depolama kapalıysa sessizce devam et */
    }
  }

  function renderComments(items) {
    if (!commentsList) return;
    commentsList.innerHTML = "";
    items.forEach(function (item) {
      const article = document.createElement("article");
      article.className = "comment-item";

      const head = document.createElement("div");
      head.className = "comment-head";

      const authorWrap = document.createElement("div");
      const authorSpan = document.createElement("span");
      authorSpan.className = "comment-author";
      authorSpan.textContent = item.name;

      const roleSpan = document.createElement("span");
      roleSpan.className = "comment-role";
      roleSpan.textContent = item.role;

      authorWrap.appendChild(authorSpan);
      authorWrap.appendChild(roleSpan);

      const dateSpan = document.createElement("span");
      dateSpan.className = "comment-date";
      dateSpan.textContent = item.date;

      head.appendChild(authorWrap);
      head.appendChild(dateSpan);

      const body = document.createElement("p");
      body.className = "comment-text";
      body.textContent = item.text;

      article.appendChild(head);
      article.appendChild(body);
      commentsList.appendChild(article);
    });
  }

  let currentComments = loadComments();
  renderComments(currentComments);

  if (commentForm) {
    commentForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const nameVal = (commentName.value || "").trim();
      const roleVal = (commentRole.value || "Okuyucu").trim();
      const textVal = (commentText.value || "").trim();

      if (nameVal.length < 2 || textVal.length < 5) {
        if (commentStatus) {
          commentStatus.textContent = "Lütfen adınızı ve en az 5 karakterlik bir yorum yazınız.";
        }
        return;
      }

      const now = new Date();
      const formattedDate = now.toLocaleDateString("tr-TR", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      });

      currentComments.unshift({
        name: nameVal,
        role: roleVal,
        date: formattedDate,
        text: textVal
      });

      saveComments(currentComments);
      renderComments(currentComments);
      commentForm.reset();

      if (commentStatus) {
        commentStatus.textContent = "Yorumunuz bu tarayıcıya yerel olarak kaydedildi.";
      }
    });
  }

  /* 7. file:// Protokolünde YouTube Hata 153 Koruması (Gerçek Küçük Resim + Oynat) */
  function initLocalVideoFallback() {
    if (window.location.protocol !== "file:") return;
    const wraps = document.querySelectorAll(".video-embed-wrap");
    wraps.forEach(function (wrap) {
      const iframe = wrap.querySelector("iframe");
      if (!iframe) return;
      const src = iframe.getAttribute("src") || "";
      const match = src.match(/embed\/([A-Za-z0-9_-]{11})/);
      if (!match) return;
      const videoId = match[1];
      const title = iframe.getAttribute("title") || "YouTube Videosunu İzle";

      const link = document.createElement("a");
      link.className = "video-local-fallback";
      link.href = "https://www.youtube.com/watch?v=" + videoId;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", title + " — YouTube'da aç");

      const img = document.createElement("img");
      img.src = "https://i.ytimg.com/vi/" + videoId + "/hqdefault.jpg";
      img.alt = title;
      img.loading = "lazy";

      const badge = document.createElement("span");
      badge.className = "video-play-btn";
      badge.textContent = "▶ YouTube’da Oynat";

      const hint = document.createElement("span");
      hint.className = "video-local-hint";
      hint.textContent = "Site internete yüklendiğinde doğrudan sayfa içinde oynar";

      link.appendChild(img);
      link.appendChild(badge);
      link.appendChild(hint);

      wrap.innerHTML = "";
      wrap.appendChild(link);
    });
  }

  /* Başlangıç Çağrıları */
  initTheme();
  updateReadingProgress();
  initLocalVideoFallback();
})();
