const NAV_ITEMS = [
  { page: "home", label: "精选", href: "index.html", group: "内容", icon: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>' },
  { page: "archive", label: "归档", href: "archive.html", group: "内容", icon: '<path d="M4 7h16v13H4z"/><path d="M3 3h18v4H3z"/><path d="M9 11h6"/>' },
  { page: "models", label: "模型榜", href: "models.html", group: "工具", icon: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>' },
  { page: "guides", label: "Agent 教程", href: "guides.html", group: "工具", icon: '<path d="M4 5h16v14H4z"/><path d="m8 9 4 3-4 3"/><path d="M14 15h4"/>' },
  { page: "changelog", label: "更新日志", href: "changelog.html", group: "关于", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
  { page: "about", label: "数据源与说明", href: "about.html", group: "关于", icon: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>' },
];

function renderSidebar() {
  const el = document.getElementById("sidebar");
  if (!el) return;
  const active = document.body.dataset.page || "home";
  const groups = ["内容", "工具", "关于"];
  const nav = groups.map((group) => `
    <div class="nav-group">
      <div class="nav-label">${group}</div>
      ${NAV_ITEMS.filter((item) => item.group === group).map((item) => `
        <a class="nav-item ${item.page === active ? "active" : ""}" href="${item.href}">
          <svg viewBox="0 0 24 24">${item.icon}</svg>
          ${item.label}
        </a>`).join("")}
    </div>`).join("");

  el.innerHTML = `
    <a class="brand" href="index.html">
      <span class="brand-mark"></span>
      <span>
        <span class="brand-name">新闻雷达</span>
        <span class="brand-sub">NEWS RADAR</span>
      </span>
    </a>
    ${nav}
    <div class="sidebar-foot">
      每天 21:00 自动更新<br>
      <a href="about.html">标题与摘要仅作索引，版权归原作者</a>
    </div>`;
}

renderSidebar();
