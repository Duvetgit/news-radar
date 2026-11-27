const SECTION_LABEL = { politics: "政治", economy: "经济", ai: "AI 科技" };
const SECTION_CLASS = { politics: "", economy: "economy", ai: "ai" };

const state = {
  dates: [],
  data: null,
  filter: "all",
  query: "",
};

const $ = (sel) => document.querySelector(sel);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

async function fetchJSON(path) {
  const resp = await fetch(path, { cache: "no-store" });
  if (!resp.ok) throw new Error(`${resp.status} ${resp.statusText}`);
  return resp.json();
}

function fmtDate(dateStr) {
  if (!dateStr) return "日期未知";
  const d = new Date(`${dateStr}T00:00:00+08:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const week = "日一二三四五六"[d.getDay()];
  return `${d.getMonth() + 1}月${d.getDate()}日 星期${week}`;
}

function allItems() {
  const sections = state.data?.sections || {};
  return ["politics", "economy", "ai"].flatMap((key) =>
    (sections[key] || []).map((item) => ({ ...item, section: key }))
  );
}

function itemCard(item) {
  const tag = SECTION_LABEL[item.section] || item.section;
  const cls = SECTION_CLASS[item.section] || "";
  const rel = item.relevance ? `<span class="rel">和你有关：${esc(item.relevance)}</span>` : "";
  const desc = item.desc ? `<p>${esc(item.desc)}</p>` : "";
  return `
    <article class="item">
      <div class="item-side">
        <span class="item-tag ${cls}">${esc(tag)}</span>
        <span>${esc(item.date || "")}</span>
      </div>
      <div>
        <h3>${esc(item.title)}</h3>
        ${desc}
        <div class="item-foot">
          <span>${esc(item.source || "")}</span>
          ${rel}
          <a class="item-link" href="${esc(item.url)}" target="_blank" rel="noopener">打开原文 →</a>
        </div>
      </div>
    </article>`;
}

function visibleItems() {
  const q = state.query.trim().toLowerCase();
  return allItems().filter((item) => {
    if (state.filter !== "all" && item.section !== state.filter) return false;
    if (!q) return true;
    return `${item.title} ${item.desc} ${item.source} ${SECTION_LABEL[item.section]}`
      .toLowerCase()
      .includes(q);
  });
}

function renderHot() {
  const hotCard = $("#hotCard");
  if (!hotCard) return;
  const items = allItems().slice(0, 5);
  if (!items.length) {
    hotCard.style.display = "none";
    return;
  }
  $("#hotCount").textContent = `${allItems().length} 条`;
  $("#hotList").innerHTML = items.map((item, index) => `
    <a class="hot-item" href="${esc(item.url)}" target="_blank" rel="noopener">
      <span class="hot-rank">${index + 1}</span>
      <span class="hot-title">${esc(item.title)}</span>
      <span class="hot-meta">${esc(SECTION_LABEL[item.section])} · ${esc(item.source || "")}</span>
    </a>`).join("");
}

function renderFeed() {
  const feed = $("#feed");
  if (!feed) return;
  const items = visibleItems();
  $("#feedDate").textContent = fmtDate(state.data?.date);
  $("#feedCount").textContent = `${items.length} 条` + (state.query ? ` · 搜索“${state.query}”` : "");
  feed.innerHTML = items.length
    ? items.map(itemCard).join("")
    : `<div class="empty">这个筛选下没有条目，换个关键词或分类试试。</div>`;
}

function renderDateSelect() {
  const select = $("#dateSelect");
  if (!select || !state.dates.length) return;
  select.innerHTML = state.dates.map((date) =>
    `<option value="${esc(date)}" ${date === state.data?.date ? "selected" : ""}>${esc(date)}</option>`
  ).join("");
}

function bindControls() {
  document.querySelectorAll("#tabs .tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#tabs .tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.filter = tab.dataset.filter;
      renderFeed();
    });
  });

  const search = $("#search");
  if (search) {
    search.addEventListener("input", () => {
      state.query = search.value;
      renderFeed();
    });
  }

  const select = $("#dateSelect");
  if (select) {
    select.addEventListener("change", () => {
      location.href = `index.html?date=${encodeURIComponent(select.value)}`;
    });
  }
}

async function loadHome() {
  try {
    state.dates = normaliseDates(await fetchJSON("data/index.json"));
  } catch (error) {
    state.dates = [];
  }

  const wanted = new URLSearchParams(location.search).get("date");
  const date = wanted || state.dates[0] || "";

  if (!date) {
    showEmpty("还没有日报数据。先运行一次 radar.py --site，或把 data/ 目录放进来。");
    return;
  }

  try {
    state.data = normaliseData(await fetchJSON(`data/${date}.json`));
  } catch (error) {
    showEmpty(`读取 ${date} 的日报失败：${error.message}。请确认 data/${date}.json 存在。`);
    return;
  }

  const subtitle = $("#subtitle");
  if (subtitle) {
    const generated = state.data.generated_at
      ? new Date(state.data.generated_at).toLocaleString("zh-CN", { hour12: false })
      : "";
    subtitle.textContent = `每天 21:00 更新 · 政治 / 经济 / AI${generated ? ` · 本页生成于 ${generated}` : ""}`;
  }

  renderHot();
  renderFeed();
  renderDateSelect();
  bindControls();
}

function normaliseDates(raw) {
  const list = Array.isArray(raw) ? raw : [];
  return list
    .map((item) => (typeof item === "string" ? item : item?.date))
    .filter(Boolean)
    .sort()
    .reverse();
}

function normaliseData(raw) {
  const sections = raw?.sections || {};
  const clean = (items) => (items || []).map((item) => ({
    ...item,
    date: (item.date || "").slice(5) || (raw.date || "").slice(5),
  }));
  return {
    ...raw,
    sections: {
      politics: clean(sections.politics),
      economy: clean(sections.economy),
      ai: clean(sections.ai),
    },
  };
}

function showEmpty(message) {
  const feed = $("#feed");
  if (feed) feed.innerHTML = `<div class="empty">${esc(message)}</div>`;
  const hot = $("#hotCard");
  if (hot) hot.style.display = "none";
  const dateEl = $("#feedDate");
  if (dateEl) dateEl.textContent = "暂无数据";
}

async function loadArchive() {
  const box = $("#archiveList");
  if (!box) return;
  try {
    state.dates = normaliseDates(await fetchJSON("data/index.json"));
  } catch (error) {
    box.innerHTML = `<div class="empty">还没有归档数据。</div>`;
    return;
  }
  if (!state.dates.length) {
    box.innerHTML = `<div class="empty">还没有归档数据。</div>`;
    return;
  }
  box.innerHTML = state.dates.map((date) => `
    <a class="archive-link" href="index.html?date=${encodeURIComponent(date)}">
      <strong>${esc(fmtDate(date))}</strong>
      <span>${esc(date)} →</span>
    </a>`).join("");
}

loadHome().then(loadArchive);
