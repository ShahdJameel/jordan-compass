// ===================================
// فلترة الوجهات والبحث
// ===================================
(function initDestinationsFilter() {
  const cards = document.querySelectorAll("[data-region][data-type]");
  if (!cards.length) return;

  const grid = cards[0].parentElement;
  const searchInput = document.getElementById("destination-search");

  let activeRegion = "all";
  let activeType = "all";
  let searchQuery = "";

  const params = new URLSearchParams(window.location.search);
  if (params.get("region")) activeRegion = params.get("region");
  if (params.get("type")) activeType = params.get("type");
  if (params.get("q")) {
    searchQuery = params.get("q").trim();
    if (searchInput) searchInput.value = searchQuery;
  }

  const emptyState = document.createElement("div");
  emptyState.className = "empty-state";
  emptyState.hidden = true;
  emptyState.innerHTML = `
    <p>لا توجد وجهات مطابقة للفلتر أو البحث الحالي.</p>
    <button type="button" class="btn btn-outline" id="reset-filters-btn">إعادة ضبط الفلاتر</button>
  `;
  if (grid) grid.appendChild(emptyState);

  function normalizeArabic(text) {
    return (text || "")
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/\s+/g, " ")
      .trim();
  }

  function syncUrl() {
    const url = new URL(window.location);
    activeRegion === "all"
      ? url.searchParams.delete("region")
      : url.searchParams.set("region", activeRegion);

    activeType === "all"
      ? url.searchParams.delete("type")
      : url.searchParams.set("type", activeType);

    searchQuery
      ? url.searchParams.set("q", searchQuery)
      : url.searchParams.delete("q");

    window.history.replaceState({}, "", url);
  }

  function applyFilters() {
    const normalizedQuery = normalizeArabic(searchQuery);
    let visibleCount = 0;

    cards.forEach((card) => {
      const okRegion = activeRegion === "all" || card.dataset.region === activeRegion;
      const okType =
        activeType === "all" ||
        card.dataset.type.split(",").map((t) => t.trim()).includes(activeType);

      const cardText = normalizeArabic(card.textContent);
      const okSearch = !normalizedQuery || cardText.includes(normalizedQuery);

      const isVisible = okRegion && okType && okSearch;
      card.hidden = !isVisible;
      if (isVisible) visibleCount++;
    });

    emptyState.hidden = visibleCount > 0;

    document.querySelectorAll("[data-filter-region]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filterRegion === activeRegion);
    });

    document.querySelectorAll("[data-filter-type]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filterType === activeType);
    });

    syncUrl();
  }

  document.querySelectorAll("[data-filter-region]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeRegion = btn.dataset.filterRegion;
      applyFilters();
    });
  });

  document.querySelectorAll("[data-filter-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeType = btn.dataset.filterType;
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim();
      applyFilters();
    });
  }

  emptyState.addEventListener("click", (e) => {
    if (e.target && e.target.id === "reset-filters-btn") {
      activeRegion = "all";
      activeType = "all";
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      applyFilters();
    }
  });

  applyFilters();
})();


// ===================================
// بيانات الميزانية ومميزاتها
// ===================================
const budgetData = {
  "موفرة": {
    room: "غرفة عادية",
    transport: "حافلة رحلات من مجمع الشمال في عمّان",
    transportImage: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=500"
  },
  "متكاملة": {
    room: "غرفة ديلوكس",
    transport: "حافلة رحلات تستقبلك من باب المنزل",
    transportImage: "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=500"
  },
  "مميزة": {
    room: "جناح VIP",
    transport: "طيران من مطار الملكة علياء الدولي في عمّان",
    transportImage: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500"
  }
};

const hotelImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500";

// عناصر الفندق والمواصلات (مستخدمة في مكانين)
function budgetFeaturesHTML(data) {
  return `
    <div class="feature-item">
      <img src="${hotelImage}" alt="صورة الفندق">
      <div>
        <h4>الفندق المعتمد للرحلة:</h4>
        <p>${data.room}</p>
      </div>
    </div>

    <div class="feature-item">
      <img src="${data.transportImage}" alt="وسيلة النقل">
      <div>
        <h4>المواصلات:</h4>
        <p>${data.transport}</p>
      </div>
    </div>
  `;
}


// ===================================
// إظهار الميزات عند اختيار الميزانية
// ===================================
(function initBudgetOptions() {
  const budgetOptions = document.querySelectorAll('input[name="budget"]');
  const budgetDetails = document.getElementById("budget-details");
  if (!budgetOptions.length || !budgetDetails) return;

  function showBudgetDetails(budget) {
    const data = budgetData[budget];
    if (!data) return;

    budgetDetails.innerHTML = `
      <h3>مميزات الميزانية ${budget}</h3>
      ${budgetFeaturesHTML(data)}
    `;
  }

  budgetOptions.forEach((option) => {
    option.addEventListener("change", () => showBudgetDetails(option.value));
  });

  const checkedOption = document.querySelector('input[name="budget"]:checked');
  if (checkedOption) showBudgetDetails(checkedOption.value);
})();


// ===================================
// مخطط الرحلات التفاعلي
// ===================================
(function initPlanner() {
  const form = document.getElementById("planner-form");
  const output = document.getElementById("planner-output");
  if (!form || !output) return;

  // أسماء الأقاليم مطابقة لقيم HTML العربية
  const presets = {
    "الشمال": {
      label: "إقليم الشمال",
      cls: "region-north",
      stops: ["غابات عجلون", "آثار جرش", "بيت ضيافة ريفي"]
    },
    "الوسط": {
      label: "إقليم الوسط",
      cls: "region-central",
      stops: ["جبل القلعة ووسط البلد", "فسيفساء مادبا", "البحر الميت"]
    },
    "الجنوب": {
      label: "إقليم الجنوب",
      cls: "region-south",
      stops: ["البتراء الوردية", "ليالي وادي رم", "العقبة"]
    }
  };

  function showMessage(message) {
    output.innerHTML = `<div class="card"><p>${message}</p></div>`;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const regionSelect = form.querySelector("#region");
    const regionKey = regionSelect.value;
    const days = Math.max(1, Math.min(30, Number(form.querySelector("#days").value) || 3));

    const selectedBudget = form.querySelector('input[name="budget"]:checked');
    const budget = selectedBudget ? selectedBudget.value : "";

    const types = [...form.querySelectorAll('input[name="types"]:checked')].map((el) => {
      const text =
        (el.labels && el.labels[0] && el.labels[0].textContent.trim()) ||
        (el.nextElementSibling && el.nextElementSibling.textContent.trim());
      return text || el.value;
    });
    const typesText = types.join("، ") || "استكشاف عام";

    const preset = presets[regionKey];
    if (!preset) {
      showMessage("يرجى اختيار الإقليم أولاً.");
      regionSelect.focus();
      return;
    }

    const features = budgetData[budget];
    if (!features) {
      showMessage("يرجى اختيار الميزانية.");
      return;
    }

    const startDate = form.querySelector("#start-date").value;
    const departurePeriod = form.querySelector("#departure-period").value;
    if (!startDate || !departurePeriod) {
      showMessage("يرجى تحديد تاريخ بداية الرحلة وفترة الانطلاق.");
      return;
    }

    const items = Array.from({ length: days }, (_, i) => {
      const stop = preset.stops[i % preset.stops.length];
      return `<li><strong>اليوم ${i + 1}:</strong> زيارة ${stop} (${typesText}).</li>`;
    }).join("");

    output.innerHTML = `
      <div class="card ${preset.cls}">
        <span class="badge">${preset.label} • ختم جواز السفر السياحي</span>
        <h3>خطتك المقترحة (${days} أيام)</h3>
        <p><strong>تاريخ بداية الرحلة:</strong> ${startDate}</p>
        <p><strong>فترة الانطلاق:</strong> ${departurePeriod}</p>
        <h4>الميزانية المختارة: ${budget}</h4>
        ${budgetFeaturesHTML(features)}
        <h4>أنواع السياحة المختارة:</h4>
        <p>${typesText}</p>
        <h4>برنامج الرحلة اليومي:</h4>
        <ol>${items}</ol>
      </div>
    `;

    output.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();


// ===================================
// نموذج المقترحات التجريبي في صفحة الفريق
// ===================================
(function initProposalForm() {
  const form = document.getElementById("proposal-form");
  const status = document.getElementById("proposal-status");
  if (!form || !status) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.nickname.value.trim() || "زائر";
    const topic = form.topic.value;
    status.textContent = `تم تسجيل مقترحك (${topic}) باسم "${name}" بنجاح (نموذج تجريبي لأغراض المشروع).`;
    form.reset();
  });
})();


// ===================================
// معرض الصور ونافذة التكبير (Lightbox)
// ===================================
(function initGallery() {
  const cards = [...document.querySelectorAll(".gallery-card")];
  const grid = document.getElementById("gallery-grid");
  if (!cards.length || !grid) return;

  const galleryCount = document.getElementById("gallery-count");
  const randomBtn = document.getElementById("random-photo-btn");

  let activeRegion = "all";
  let activePlace = "all";

  const params = new URLSearchParams(window.location.search);
  if (params.get("region")) activeRegion = params.get("region");
  if (params.get("place")) activePlace = params.get("place");

  const emptyState = document.createElement("div");
  emptyState.className = "empty-state";
  emptyState.hidden = true;
  emptyState.innerHTML = `
    <p>لا توجد صور مطابقة لهذا الاختيار حالياً.</p>
    <button type="button" class="btn btn-outline" id="gallery-reset-btn">عرض كل الصور</button>
  `;
  grid.appendChild(emptyState);

  function getVisibleCards() {
    return cards.filter((card) => !card.hidden);
  }

  function applyGalleryFilters() {
    let count = 0;
    cards.forEach((card) => {
      const okRegion = activeRegion === "all" || card.dataset.region === activeRegion;
      const okPlace = activePlace === "all" || card.dataset.place === activePlace;
      const visible = okRegion && okPlace;
      card.hidden = !visible;
      if (visible) count++;
    });

    emptyState.hidden = count > 0;
    if (galleryCount) galleryCount.textContent = `عدد الصور المعروضة: ${count}`;

    document.querySelectorAll("[data-gallery-region]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.galleryRegion === activeRegion);
    });
    document.querySelectorAll("[data-gallery-place]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.galleryPlace === activePlace);
    });

    const url = new URL(window.location);
    activeRegion === "all" ? url.searchParams.delete("region") : url.searchParams.set("region", activeRegion);
    activePlace === "all" ? url.searchParams.delete("place") : url.searchParams.set("place", activePlace);
    window.history.replaceState({}, "", url);
  }

  document.querySelectorAll("[data-gallery-region]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeRegion = btn.dataset.galleryRegion;
      applyGalleryFilters();
    });
  });

  document.querySelectorAll("[data-gallery-place]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activePlace = btn.dataset.galleryPlace;
      applyGalleryFilters();
    });
  });

  emptyState.addEventListener("click", (e) => {
    if (e.target && e.target.id === "gallery-reset-btn") {
      activeRegion = "all";
      activePlace = "all";
      applyGalleryFilters();
    }
  });

  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  const lbCaption = document.getElementById("lightbox-caption");
  const lbClose = document.getElementById("lightbox-close");
  const lbPrev = document.getElementById("lightbox-prev");
  const lbNext = document.getElementById("lightbox-next");
  let currentIndex = 0;

  function showAt(index) {
    const visible = getVisibleCards();
    if (!visible.length) return;
    currentIndex = (index + visible.length) % visible.length;
    const card = visible[currentIndex];
    const img = card.querySelector("img");
    const caption = card.querySelector("figcaption");
    if (!img || !lbImg || !lbCaption) return;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = caption ? caption.textContent.trim() : img.alt;
  }

  function openLightbox(card) {
    if (!lightbox) return;
    const visible = getVisibleCards();
    currentIndex = visible.indexOf(card);
    if (currentIndex === -1) return;
    showAt(currentIndex);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openLightbox(card));
  });

  if (randomBtn) {
    randomBtn.addEventListener("click", () => {
      const visible = getVisibleCards();
      if (!visible.length) return;
      openLightbox(visible[Math.floor(Math.random() * visible.length)]);
    });
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => showAt(currentIndex - 1));
  if (lbNext) lbNext.addEventListener("click", () => showAt(currentIndex + 1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showAt(currentIndex + 1);
    if (e.key === "ArrowRight") showAt(currentIndex - 1);
  });

  applyGalleryFilters();
})();
