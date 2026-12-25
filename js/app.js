// فلترة الوجهات حسب الإقليم ونوع السياحة + قراءة باراميترات الرابط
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
      const okRegion = activeRegion === "all" || card.dataset.region === activeRegion;
      const okType = activeType === "all" || card.dataset.type.split(",").includes(activeType);
      card.hidden = !(okRegion && okType);
    });
 
    document.querySelectorAll("[data-filter-region]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filterRegion === activeRegion);
    });
    document.querySelectorAll("[data-filter-type]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filterType === activeType);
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
 
// مخطط الرحلات التفاعلي
(function initPlanner() {
  const form = document.getElementById("planner-form");
  const output = document.getElementById("planner-output");
  if (!form || !output) return;
 
  const presets = {
    north: { label: "إقليم الشمال", cls: "region-north", stops: ["غابات عجلون", "آثار جرش", "بيت ضيافة ريفي"] },
    central: { label: "إقليم الوسط", cls: "region-central", stops: ["جبل القلعة ووسط البلد", "فسيفساء مادبا", "البحر الميت"] },
    south: { label: "إقليم الجنوب", cls: "region-south", stops: ["البتراء الوردية", "ليالي وادي رم", "العقبة"] }
  };
 
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const regionKey = form.region.value;
    const days = Math.max(1, Math.min(7, Number(form.days.value) || 3));
    const budget = form.budget.value;
    const types = [...form.querySelectorAll('input[name="types"]:checked')].map((el) => el.labels[0].textContent.trim());
    const preset = presets[regionKey];
 
    const items = Array.from({ length: days }, (_, i) => {
      const stop = preset.stops[i % preset.stops.length];
      return `<li><strong>اليوم ${i + 1}:</strong> زيارة ${stop} (${types.join("، ") || "استكشاف عام"} — ميزانية ${budget}).</li>`;
    }).join("");
 
    output.innerHTML = `
      <div class="card ${preset.cls}">
        <span class="badge">${preset.label} • ختم جواز السفر السياحي</span>
        <h3>خطتك المقترحة (${days} أيام)</h3>
        <ol>${items}</ol>
      </div>
    `;
  });
})();
 
// نموذج المقترحات التجريبي في صفحة الفريق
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
