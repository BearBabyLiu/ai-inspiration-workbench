(function () {
  const PACKAGING = 18;
  const SAMPLE = { cost: 95, price: 279, promo: 50000 };
  const platforms = {
    youpin: {
      name: "小米有品",
      rate: 0.1,
      deposit: "¥50,000 可退押金",
      shipping: "独家首发，30 天内必须发货",
      settlement: "70% / 30% 分两笔结款",
    },
    bili3c: {
      name: "B 站 3C 店",
      rate: 0.05,
      deposit: "押金 ¥10,000",
      shipping: "按店铺约定发货，确认收货后结款",
      settlement: "确认收货结款",
    },
    biligeek: {
      name: "B 站极客创造",
      rate: 0.006,
      deposit: "押金 ¥100",
      shipping: "按类目约定发货，确认收货后结款",
      settlement: "确认收货结款",
    },
    xhs: {
      name: "小红书店",
      rate: 0.05,
      deposit: "开店押金以平台实际规则为准",
      shipping: "无 30 天强发货违约金",
      settlement: "确认收货后陆续回款",
    },
  };

  const budgetSets = {
    "bars-1": [
      { name: "小红书博主合作与推广测款", min: 1.0, max: 2.5, label: "¥1.0 万–¥2.5 万" },
      { name: "真机演示视频与图文拍摄", min: 0.5, max: 1.5, label: "¥0.5 万–¥1.5 万" },
      { name: "开店押金（可退）", min: 0.01, max: 1.0, label: "¥100–¥1.0 万" },
    ],
    "bars-2": [
      { name: "小米有品押金（可退）", min: 5.0, max: 5.0, label: "¥5.0 万" },
      { name: "详情页精修 / 视频 / 评测", min: 3.0, max: 6.0, label: "¥3.0 万–¥6.0 万" },
      { name: "硬件必备认证（SRRC / 3C / 质检）", min: 2.0, max: 6.0, label: "¥2.0 万–¥6.0 万" },
      { name: "开卖冲榜推广费", min: 2.0, max: 5.0, label: "¥2.0 万–¥5.0 万" },
    ],
  };

  function money(value) {
    const abs = Math.abs(value);
    const formatted = abs.toLocaleString("zh-CN", {
      minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
    return (value < 0 ? "-¥" : "¥") + formatted;
  }

  function readNumber(id) {
    const value = Number(document.getElementById(id).value);
    return Number.isFinite(value) ? value : 0;
  }

  function setupTabs(tabSelector) {
    const tabs = Array.from(document.querySelectorAll(tabSelector));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const list = tab.parentElement;
        list.querySelectorAll('[role="tab"]').forEach((item) => {
          const selected = item === tab;
          item.setAttribute("aria-selected", selected ? "true" : "false");
          const panel = document.getElementById(item.getAttribute("aria-controls"));
          if (panel) panel.hidden = !selected;
        });
      });
    });
  }

  function renderBars(id) {
    const host = document.getElementById(id);
    const items = budgetSets[id];
    const scale = Math.max(...items.map((item) => item.max));
    host.innerHTML = items
      .map((item) => {
        const width = Math.max((item.max / scale) * 100, 4);
        return (
          '<div class="bar-row">' +
          '<div class="bar-meta"><span>' +
          item.name +
          "</span><span>" +
          item.label +
          "</span></div>" +
          '<div class="bar-track"><div class="bar-fill" style="width:' +
          width +
          '%"></div></div>' +
          "</div>"
        );
      })
      .join("");
  }

  let currentPlatform = "youpin";

  function renderCalc() {
    const platform = platforms[currentPlatform];
    const cost = readNumber("cost");
    const price = readNumber("price");
    const promo = readNumber("promo");
    const commission = price * platform.rate;
    const net = price - cost - commission - PACKAGING;
    const margin = price > 0 ? (net / price) * 100 : 0;
    const profitable = net > 0;
    const units = profitable ? Math.ceil(promo / net) : null;
    const profitAtThousand = net * 1000 - promo;
    const host = document.getElementById("calc-results");
    host.innerHTML =
      resultCard("当前平台", platform.name) +
      resultCard("平台每台抽成", money(commission) + "（" + (platform.rate * 100).toFixed(platform.rate < 0.01 ? 1 : 0) + "%）") +
      resultCard("每台快递包装预留", money(PACKAGING)) +
      resultCard(
        "每台净赚与毛利率",
        money(net) + " · " + margin.toFixed(1) + "%",
        profitable ? "good" : "bad"
      ) +
      resultCard(
        "卖多少台能把推广费赚回来",
        units ? units.toLocaleString("zh-CN") + " 台" : "按当前数字还回不了本"
      ) +
      resultCard(
        "卖到 1,000 台扣完推广费净赚",
        money(profitAtThousand),
        profitAtThousand >= 0 ? "good" : "bad"
      ) +
      resultCard("押金与发货要求", platform.deposit + "；" + platform.shipping) +
      resultCard("怎么结款", platform.settlement);
  }

  function resultCard(label, value, tone) {
    return (
      '<div class="result' +
      (tone ? " " + tone : "") +
      '"><span>' +
      label +
      "</span><strong>" +
      value +
      "</strong></div>"
    );
  }

  setupTabs('#hooks [role="tab"]');
  setupTabs('#budget [role="tab"]');
  renderBars("bars-1");
  renderBars("bars-2");

  document.querySelectorAll("[data-platform]").forEach((button) => {
    button.addEventListener("click", () => {
      currentPlatform = button.getAttribute("data-platform");
      document.querySelectorAll("[data-platform]").forEach((item) => {
        item.setAttribute("aria-pressed", item === button ? "true" : "false");
      });
      renderCalc();
    });
  });

  ["cost", "price", "promo"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderCalc);
  });

  document.getElementById("reset-calc").addEventListener("click", () => {
    document.getElementById("cost").value = String(SAMPLE.cost);
    document.getElementById("price").value = String(SAMPLE.price);
    document.getElementById("promo").value = String(SAMPLE.promo);
    renderCalc();
  });

  renderCalc();
})();
