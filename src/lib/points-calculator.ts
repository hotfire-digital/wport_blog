/**
 * 文章內的「評點制簡易計算機」。
 *
 * Markdown 裡放一個佔位區塊即可：
 *
 *   <div class="points-calculator" data-full-url="https://wport.me/services/points-calculator">
 *   <p><a href="https://wport.me/services/points-calculator">開啟評點計算機</a></p>
 *   </div>
 *
 * 有 JS 時換成 8 個下拉選單＋即時總分；沒有 JS 時保留原本的連結。
 * 右下「下載 PDF」會開一頁乾淨的結果摘要並叫出列印視窗，選「另存為 PDF」即可存檔。
 *
 * 配分與完整版計算機（wport.me/services/points-calculator）一致，
 * 依據「外國人從事就業服務法第四十六條第一項第一款至第六款工作資格及審查標準」第 5 條之 1。
 */

interface Option {
  label: string;
  points: number;
}

interface Item {
  key: string;
  label: string;
  max: number;
  options: Option[];
  /** 預設選第幾個選項 */
  defaultIndex?: number;
}

const PASS = 70;

const ITEMS: Item[] = [
  {
    key: "education",
    label: "學歷（在台取得）",
    max: 30,
    defaultIndex: 2,
    options: [
      { label: "請選擇", points: 0 },
      { label: "副學士（限特定科系）", points: 5 },
      { label: "學士", points: 10 },
      { label: "碩士", points: 20 },
      { label: "博士", points: 30 },
    ],
  },
  {
    key: "salary",
    label: "聘僱薪資（勞動契約平均月薪）",
    max: 40,
    options: [
      { label: "未滿 31,520", points: 0 },
      { label: "31,520～34,999", points: 10 },
      { label: "35,000～39,999", points: 20 },
      { label: "40,000～47,970", points: 30 },
      { label: "47,971 以上", points: 40 },
    ],
  },
  {
    key: "experience",
    label: "工作或實習經驗",
    max: 20,
    options: [
      { label: "沒有", points: 0 },
      { label: "工作 1～2 年，或在台實習累計滿 1 年", points: 10 },
      { label: "工作 2 年以上", points: 20 },
    ],
  },
  {
    key: "qualification",
    label: "擔任職務資格",
    max: 20,
    options: [
      { label: "沒有", points: 0 },
      { label: "有和工作相關的證照、訓練或得獎", points: 20 },
    ],
  },
  {
    key: "chinese",
    label: "華語能力",
    max: 30,
    options: [
      { label: "還沒有", points: 0 },
      { label: "進階（TOCFL 3 級）", points: 20 },
      { label: "高階（TOCFL 4 級）", points: 25 },
      { label: "流利以上（TOCFL 5 級以上）", points: 30 },
    ],
  },
  {
    key: "language",
    label: "他國語言或成長經驗",
    max: 20,
    options: [
      { label: "沒有", points: 0 },
      { label: "1 種（或在他國連續住 6 年以上）", points: 10 },
      { label: "2 種以上", points: 20 },
    ],
  },
  {
    key: "policy",
    label: "配合政府政策",
    max: 20,
    options: [
      { label: "不符合", points: 0 },
      { label: "符合（公司或學歷其一）", points: 20 },
    ],
  },
  {
    key: "scholarship",
    label: "獎學金或成績",
    max: 20,
    options: [
      { label: "沒有", points: 0 },
      { label: "學校獎學金，或前 50% 且 GPA 3.0", points: 5 },
      { label: "政府獎學金，或前 30%", points: 20 },
    ],
  },
];

const TOTAL_MAX = ITEMS.reduce((sum, item) => sum + item.max, 0);

export function initPointsCalculators(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(".points-calculator").forEach((box) => {
    if (box.dataset.enhanced) return;
    box.dataset.enhanced = "true";
    const fullUrl = box.dataset.fullUrl ?? "https://wport.me/services/points-calculator";

    box.replaceChildren();

    const head = el("div", "pc-head");
    head.append(el("p", "pc-title", "評點制簡易計算機"), el("p", "pc-hint", "每一項選最符合你的情況，總分即時更新"));

    const list = el("div", "pc-list");
    const selects: HTMLSelectElement[] = ITEMS.map((item) => {
      const row = el("label", "pc-row");
      const name = el("span", "pc-label", item.label);
      const select = document.createElement("select");
      select.className = "pc-select";
      select.name = item.key;
      item.options.forEach((opt, i) => {
        const o = document.createElement("option");
        o.value = String(i);
        o.textContent = `${opt.label}（${opt.points} 分）`;
        select.append(o);
      });
      select.value = String(item.defaultIndex ?? 0);
      row.append(name, select);
      list.append(row);
      return select;
    });

    const result = el("div", "pc-result");
    const score = el("p", "pc-score");
    const status = el("p", "pc-status");
    status.setAttribute("aria-live", "polite");
    const bar = el("div", "pc-bar");
    const fill = el("div", "pc-bar-fill");
    const mark = el("div", "pc-bar-mark");
    mark.style.left = `${(PASS / TOTAL_MAX) * 100}%`;
    bar.append(fill, mark);
    result.append(score, bar, status);

    const foot = el("div", "pc-foot");
    const more = document.createElement("a");
    more.href = fullUrl;
    more.className = "pc-more";
    more.textContent = "看每一項的認定方式與文件 →";
    const pdf = document.createElement("button");
    pdf.type = "button";
    pdf.className = "pc-pdf";
    pdf.textContent = "下載 PDF";
    pdf.title = "會開啟列印視窗，目的地選「另存為 PDF」";
    foot.append(more, pdf);

    const note = el("p", "pc-note", "自我評估用，實際點數與文件以勞動部審查為準。");

    box.append(head, list, result, foot, note);

    const picked = () => ITEMS.map((item, i) => item.options[Number(selects[i].value)]);
    const total = () => picked().reduce((sum, o) => sum + o.points, 0);

    const update = () => {
      const t = total();
      score.innerHTML = `<strong>${t}</strong> / ${TOTAL_MAX} 分`;
      fill.style.width = `${Math.min(100, (t / TOTAL_MAX) * 100)}%`;
      const passed = t >= PASS;
      box.classList.toggle("is-pass", passed);
      status.textContent = passed ? `已達 ${PASS} 分門檻` : `距離 ${PASS} 分門檻還差 ${PASS - t} 分`;
    };

    selects.forEach((s) => s.addEventListener("change", update));
    pdf.addEventListener("click", () => openPrintable(picked(), total(), fullUrl));
    update();
  });
}

/** 開一頁只有結果摘要的頁面並叫出列印視窗（使用者選「另存為 PDF」）。 */
function openPrintable(picked: Option[], total: number, fullUrl: string): void {
  const passed = total >= PASS;
  const date = new Date().toLocaleDateString("zh-TW");
  const rows = ITEMS.map(
    (item, i) =>
      `<tr><th>${esc(item.label)}</th><td>${esc(picked[i].label)}</td><td class="n">${picked[i].points} / ${item.max}</td></tr>`
  ).join("");
  const logo = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, "")}/wport.svg`, window.location.origin).href;

  const page = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
<title>評點制自我評估結果 ${date}</title>
<style>
  @page { size: A4; margin: 18mm; }
  body { font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif; color: #2E2E2E; margin: 0; }
  header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #0D7C70; padding-bottom: 12px; }
  header img { height: 32px; }
  header span { color: #707070; font-size: 13px; }
  h1 { font-size: 22px; margin: 24px 0 4px; }
  .total { font-size: 15px; margin: 0 0 20px; color: ${passed ? "#0D7C70" : "#B45309"}; font-weight: 700; }
  .total b { font-size: 34px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { border-bottom: 1px solid #D7D7D7; padding: 10px 8px; text-align: left; vertical-align: top; }
  th { width: 34%; font-weight: 700; }
  td.n { width: 16%; text-align: right; white-space: nowrap; }
  tfoot td { font-weight: 700; border-bottom: none; }
  .note { margin-top: 24px; font-size: 12px; color: #707070; line-height: 1.7; }
</style></head><body>
<header><img src="${logo}" alt="WPORT"><span>${date}</span></header>
<h1>評點制自我評估結果</h1>
<p class="total"><b>${total}</b> / ${TOTAL_MAX} 分，${passed ? `已達 ${PASS} 分門檻` : `距離 ${PASS} 分門檻還差 ${PASS - total} 分`}</p>
<table><tbody>${rows}</tbody><tfoot><tr><td></td><td>合計</td><td class="n">${total} / ${TOTAL_MAX}</td></tr></tfoot></table>
<p class="note">本表為自我評估，不是官方審查結果，實際點數與應備文件以勞動部審查為準。<br>
評點制須由雇主申請。每一項的認定方式與文件：${esc(fullUrl)}</p>
<script>window.onload = function () { window.focus(); window.print(); };</${"script"}>
</body></html>`;
  const url = URL.createObjectURL(new Blob([page], { type: "text/html" }));
  const win = window.open(url, "_blank");
  if (!win) window.alert("瀏覽器擋下了新視窗，請允許彈出視窗後再試一次。");
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  if (text) node.textContent = text;
  return node;
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
}
