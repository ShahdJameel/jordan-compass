
(function initDestinationsFilter() {
  const cards = document.querySelectorAll("[data-region][data-type]");
  if (!cards.length) return;

  let activeRegion = "all";
  let activeType = "all";

  const params = new URLSearchParams(window.location.search);
  if (params.get("region")) activeRegion = params.get("region");
  if (params.get("type")) activeType = params.get("type");

  function applyFilters() {
    cards.forEach((card) => {
      const okRegion =
        activeRegion === "all" ||
        card.dataset.region === activeRegion;

      const okType =
        activeType === "all" ||
        card.dataset.type.split(",").includes(activeType);

      card.hidden = !(okRegion && okType);
    });

    document.querySelectorAll("[data-filter-region]").forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.dataset.filterRegion === activeRegion
      );
    });

    document.querySelectorAll("[data-filter-type]").forEach((btn) => {
      btn.classList.toggle(
        "active",
        btn.dataset.filterType === activeType
      );
    });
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

  applyFilters();
})();


// ===================================
// بيانات الميزانية ومميزاتها
// ===================================

const budgetData = {
  "موفرة": {
    room: "غرفة عادية",
    transport: "حافلة رحلات من مجمع الشمال في عمّان",
    transportImage:
      "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=500"
  },

  "متكاملة": {
    room: "غرفة ديلوكس",
    transport: "حافلة رحلات تستقبلك من باب المنزل",
    transportImage:
      "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=500"
  },

  "مميزة": {
    room: "جناح VIP",
    transport: "طيران من مطار الملكة علياء الدولي في عمّان",
    transportImage:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=500"
  }
};


// ===================================
// إظهار الميزات عند اختيار الميزانية
// ===================================

(function initBudgetOptions() {
  const budgetOptions = document.querySelectorAll(
    'input[name="budget"]'
  );

  const budgetDetails = document.getElementById("budget-details");

  if (!budgetOptions.length || !budgetDetails) return;

  function showBudgetDetails(budget) {
    const data = budgetData[budget];
    if (!data) return;

    budgetDetails.innerHTML = `
      <h3>مميزات الميزانية ${budget}</h3>

      <div class="feature-item">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500"
          alt="صورة الفندق"
        >

        <div>
          <h4>الفندق المعتمد للرحلة:</h4>
          <p>${data.room}</p>
        </div>
      </div>

      <div class="feature-item">
        <img
          src="${data.transportImage}"
          alt="وسيلة النقل"
        >

        <div>
          <h4>المواصلات:</h4>
          <p>${data.transport}</p>
        </div>
      </div>
    `;
  }

  budgetOptions.forEach((option) => {
    option.addEventListener("change", () => {
      showBudgetDetails(option.value);
    });
  });

  const checkedOption = document.querySelector(
    'input[name="budget"]:checked'
  );

  if (checkedOption) {
    showBudgetDetails(checkedOption.value);
  }
})();


// ===================================
// مخطط الرحلات التفاعلي
// ===================================

(function initPlanner() {
  const form = document.getElementById("planner-form");
  const output = document.getElementById("planner-output");

  if (!form || !output) return;

  // تم توحيد أسماء الأقاليم مع قيم HTML العربية

  const presets = {
    "الشمال": {
      label: "إقليم الشمال",
      cls: "region-north",
      stops: [
        "غابات عجلون",
        "آثار جرش",
        "بيت ضيافة ريفي"
      ]
    },

    "الوسط": {
      label: "إقليم الوسط",
      cls: "region-central",
      stops: [
        "جبل القلعة ووسط البلد",
        "فسيفساء مادبا",
        "البحر الميت"
      ]
    },

    "الجنوب": {
      label: "إقليم الجنوب",
      cls: "region-south",
      stops: [
        "البتراء الوردية",
        "ليالي وادي رم",
        "العقبة"
      ]
    }
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // قراءة الإقليم المختار
    const regionKey = form.querySelector("#region").value;

    // قراءة عدد الأيام
    const daysInput = form.querySelector("#days");

    const days = Math.max(
      1,
      Math.min(30, Number(daysInput.value) || 3)
    );

    // قراءة الميزانية
    const selectedBudget = form.querySelector(
      'input[name="budget"]:checked'
    );

    const budget = selectedBudget
      ? selectedBudget.value
      : "";

    // قراءة أنواع السياحة المختارة
    const types = [
      ...form.querySelectorAll('input[name="types"]:checked')
    ].map((el) => {
      return el.nextElementSibling
        ? el.nextElementSibling.textContent.trim()
        : el.value;
    });

    // البحث عن الإقليم
    const preset = presets[regionKey];

    if (!regionKey || !preset) {
      output.innerHTML = `
        <div class="card">
          <p>يرجى اختيار الإقليم أولاً.</p>
        </div>
      `;
      form.querySelector("#region").focus();
      return;
    }

    // التأكد من اختيار الميزانية
    if (!budgetData[budget]) {
      output.innerHTML = `
        <div class="card">
          <p>يرجى اختيار الميزانية.</p>
        </div>
      `;
      return;
    }

    // التأكد من التاريخ ووقت الانطلاق
    const startDate = form.querySelector("#start-date").value;
    const departurePeriod =
      form.querySelector("#departure-period").value;

    if (!startDate || !departurePeriod) {
      output.innerHTML = `
        <div class="card">
          <p>يرجى تحديد تاريخ بداية الرحلة وفترة الانطلاق.</p>
        </div>
      `;
      return;
    }

    const features = budgetData[budget];

    // إنشاء برنامج الرحلة
    const items = Array.from(
      { length: days },
      (_, i) => {
        const stop =
          preset.stops[i % preset.stops.length];

        return `
          <li>
            <strong>اليوم ${i + 1}:</strong>
            زيارة ${stop}
            (${types.join("، ") || "استكشاف عام"}).
          </li>
        `;
      }
    ).join("");

    // عرض الخطة
    output.innerHTML = `
      <div class="card ${preset.cls}">

        <span class="badge">
          ${preset.label} • ختم جواز السفر السياحي
        </span>

        <h3>خطتك المقترحة (${days} أيام)</h3>

        <p>
          <strong>تاريخ بداية الرحلة:</strong>
          ${startDate}
        </p>

        <p>
          <strong>فترة الانطلاق:</strong>
          ${departurePeriod}
        </p>

        <h4>الميزانية المختارة: ${budget}</h4>

        <div class="feature-item">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500"
            alt="الفندق"
          >

          <div>
            <h4>الفندق المعتمد للرحلة:</h4>
            <p>${features.room}</p>
          </div>
        </div>

        <div class="feature-item">
          <img
            src="${features.transportImage}"
            alt="المواصلات"
          >

          <div>
            <h4>المواصلات:</h4>
            <p>${features.transport}</p>
          </div>
        </div>

        <h4>أنواع السياحة المختارة:</h4>
        <p>${types.join("، ") || "استكشاف عام"}</p>

        <h4>برنامج الرحلة اليومي:</h4>

        <ol>
          ${items}
        </ol>

      </div>
    `;

    output.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
})();


// ===================================
// نموذج المقترحات التجريبي
// ===================================

(function initProposalForm() {
  const form = document.getElementById("proposal-form");
  const status = document.getElementById("proposal-status");

  if (!form || !status) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name =
      form.nickname.value.trim() || "زائر";

    const topic = form.topic.value;

    status.textContent =
      `تم تسجيل مقترحك (${topic}) باسم "${name}" بنجاح (نموذج تجريبي لأغراض المشروع).`;

    form.reset();
  });
})();
  
  
