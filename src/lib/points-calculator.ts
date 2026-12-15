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
 * 介面文字依 <html lang> 切換五個語系（zh-TW / en / id / vi / th）。
 *
 * 配分與完整版計算機（wport.me/services/points-calculator）一致，
 * 依據「外國人從事就業服務法第四十六條第一項第一款至第六款工作資格及審查標準」第 5 條之 1。
 */

type Lang = "zh" | "en" | "id" | "vi" | "th";
type Text = Record<Lang, string>;

interface Option {
  label: Text;
  points: number;
}

interface Item {
  key: string;
  label: Text;
  max: number;
  options: Option[];
  /** 預設選第幾個選項 */
  defaultIndex?: number;
}

const PASS = 70;

const NONE: Text = { zh: "沒有", en: "None", id: "Tidak ada", vi: "Không có", th: "ไม่มี" };

const ITEMS: Item[] = [
  {
    key: "education",
    label: {
      zh: "學歷（在台取得）",
      en: "Degree (earned in Taiwan)",
      id: "Gelar (diperoleh di Taiwan)",
      vi: "Bằng cấp (lấy tại Đài Loan)",
      th: "วุฒิการศึกษา (ได้รับในไต้หวัน)",
    },
    max: 30,
    defaultIndex: 2,
    options: [
      { label: { zh: "請選擇", en: "Select", id: "Pilih", vi: "Chọn", th: "เลือก" }, points: 0 },
      {
        label: {
          zh: "副學士（限特定科系）",
          en: "Associate (certain fields only)",
          id: "Associate (bidang tertentu)",
          vi: "Cao đẳng (một số ngành)",
          th: "อนุปริญญา (บางสาขา)",
        },
        points: 5,
      },
      { label: { zh: "學士", en: "Bachelor's", id: "Sarjana", vi: "Cử nhân", th: "ปริญญาตรี" }, points: 10 },
      { label: { zh: "碩士", en: "Master's", id: "Magister", vi: "Thạc sĩ", th: "ปริญญาโท" }, points: 20 },
      { label: { zh: "博士", en: "Doctorate", id: "Doktor", vi: "Tiến sĩ", th: "ปริญญาเอก" }, points: 30 },
    ],
  },
  {
    key: "salary",
    label: {
      zh: "聘僱薪資（勞動契約平均月薪）",
      en: "Salary (average monthly, per contract)",
      id: "Gaji (rata-rata bulanan di kontrak)",
      vi: "Lương (bình quân tháng theo hợp đồng)",
      th: "เงินเดือน (เฉลี่ยต่อเดือนตามสัญญา)",
    },
    max: 40,
    options: [
      {
        label: {
          zh: "未滿 31,520",
          en: "Under 31,520",
          id: "Di bawah 31.520",
          vi: "Dưới 31.520",
          th: "ต่ำกว่า 31,520",
        },
        points: 0,
      },
      {
        label: {
          zh: "31,520～34,999",
          en: "31,520–34,999",
          id: "31.520–34.999",
          vi: "31.520–34.999",
          th: "31,520–34,999",
        },
        points: 10,
      },
      {
        label: {
          zh: "35,000～39,999",
          en: "35,000–39,999",
          id: "35.000–39.999",
          vi: "35.000–39.999",
          th: "35,000–39,999",
        },
        points: 20,
      },
      {
        label: {
          zh: "40,000～47,970",
          en: "40,000–47,970",
          id: "40.000–47.970",
          vi: "40.000–47.970",
          th: "40,000–47,970",
        },
        points: 30,
      },
      {
        label: {
          zh: "47,971 以上",
          en: "47,971 or more",
          id: "47.971 ke atas",
          vi: "Từ 47.971 trở lên",
          th: "47,971 ขึ้นไป",
        },
        points: 40,
      },
    ],
  },
  {
    key: "experience",
    label: {
      zh: "工作或實習經驗",
      en: "Work or internship experience",
      id: "Pengalaman kerja atau magang",
      vi: "Kinh nghiệm làm việc hoặc thực tập",
      th: "ประสบการณ์ทำงานหรือฝึกงาน",
    },
    max: 20,
    options: [
      { label: NONE, points: 0 },
      {
        label: {
          zh: "工作 1～2 年，或在台實習累計滿 1 年",
          en: "1–2 years of work, or 1 year of internships in Taiwan",
          id: "Kerja 1–2 tahun, atau magang di Taiwan total 1 tahun",
          vi: "Làm việc 1–2 năm, hoặc thực tập tại Đài Loan đủ 1 năm",
          th: "ทำงาน 1–2 ปี หรือฝึกงานในไต้หวันรวมครบ 1 ปี",
        },
        points: 10,
      },
      {
        label: {
          zh: "工作 2 年以上",
          en: "2+ years of work",
          id: "Kerja 2 tahun ke atas",
          vi: "Làm việc từ 2 năm trở lên",
          th: "ทำงาน 2 ปีขึ้นไป",
        },
        points: 20,
      },
    ],
  },
  {
    key: "qualification",
    label: {
      zh: "擔任職務資格",
      en: "Job-related qualifications",
      id: "Kualifikasi jabatan",
      vi: "Tư cách đảm nhiệm công việc",
      th: "คุณสมบัติสำหรับตำแหน่งงาน",
    },
    max: 20,
    options: [
      { label: NONE, points: 0 },
      {
        label: {
          zh: "有和工作相關的證照、訓練或得獎",
          en: "Job-related license, training, or award",
          id: "Sertifikat, pelatihan, atau penghargaan terkait pekerjaan",
          vi: "Có chứng chỉ, đào tạo hoặc giải thưởng liên quan",
          th: "มีใบรับรอง การฝึกอบรม หรือรางวัลที่เกี่ยวข้องกับงาน",
        },
        points: 20,
      },
    ],
  },
  {
    key: "chinese",
    label: {
      zh: "華語能力",
      en: "Chinese ability",
      id: "Kemampuan bahasa Mandarin",
      vi: "Năng lực tiếng Hoa",
      th: "ความสามารถภาษาจีน",
    },
    max: 30,
    options: [
      { label: { zh: "還沒有", en: "Not yet", id: "Belum ada", vi: "Chưa có", th: "ยังไม่มี" }, points: 0 },
      {
        label: {
          zh: "進階（TOCFL 3 級）",
          en: "Advanced (TOCFL Level 3)",
          id: "Lanjutan (TOCFL Level 3)",
          vi: "Tiến bộ (TOCFL cấp 3)",
          th: "ก้าวหน้า (TOCFL ระดับ 3)",
        },
        points: 20,
      },
      {
        label: {
          zh: "高階（TOCFL 4 級）",
          en: "High-advanced (TOCFL Level 4)",
          id: "Mahir (TOCFL Level 4)",
          vi: "Cao cấp (TOCFL cấp 4)",
          th: "สูง (TOCFL ระดับ 4)",
        },
        points: 25,
      },
      {
        label: {
          zh: "流利以上（TOCFL 5 級以上）",
          en: "Fluent or above (TOCFL Level 5+)",
          id: "Fasih ke atas (TOCFL Level 5+)",
          vi: "Lưu loát trở lên (TOCFL cấp 5+)",
          th: "คล่องแคล่วขึ้นไป (TOCFL ระดับ 5+)",
        },
        points: 30,
      },
    ],
  },
  {
    key: "language",
    label: {
      zh: "他國語言或成長經驗",
      en: "Other languages or upbringing",
      id: "Bahasa lain atau latar belakang",
      vi: "Ngoại ngữ khác hoặc kinh nghiệm sống",
      th: "ภาษาอื่นหรือประสบการณ์การเติบโต",
    },
    max: 20,
    options: [
      { label: NONE, points: 0 },
      {
        label: {
          zh: "1 種（或在他國連續住 6 年以上）",
          en: "1 language (or 6+ years living abroad)",
          id: "1 bahasa (atau tinggal di luar negeri 6+ tahun)",
          vi: "1 ngôn ngữ (hoặc sống ở nước khác 6+ năm)",
          th: "1 ภาษา (หรืออาศัยในต่างประเทศ 6 ปีขึ้นไป)",
        },
        points: 10,
      },
      {
        label: { zh: "2 種以上", en: "2 or more", id: "2 bahasa atau lebih", vi: "Từ 2 ngôn ngữ", th: "2 ภาษาขึ้นไป" },
        points: 20,
      },
    ],
  },
  {
    key: "policy",
    label: {
      zh: "配合政府政策",
      en: "Government policy fit",
      id: "Sesuai kebijakan pemerintah",
      vi: "Phù hợp chính sách chính phủ",
      th: "สอดคล้องกับนโยบายรัฐบาล",
    },
    max: 20,
    options: [
      {
        label: { zh: "不符合", en: "Does not apply", id: "Tidak memenuhi", vi: "Không đáp ứng", th: "ไม่เข้าเงื่อนไข" },
        points: 0,
      },
      {
        label: {
          zh: "符合（公司或學歷其一）",
          en: "Applies (company or degree program)",
          id: "Memenuhi (perusahaan atau program studi)",
          vi: "Đáp ứng (công ty hoặc chương trình học)",
          th: "เข้าเงื่อนไข (บริษัทหรือหลักสูตร)",
        },
        points: 20,
      },
    ],
  },
  {
    key: "scholarship",
    label: {
      zh: "獎學金或成績",
      en: "Scholarships or grades",
      id: "Beasiswa atau nilai",
      vi: "Học bổng hoặc thành tích",
      th: "ทุนการศึกษาหรือผลการเรียน",
    },
    max: 20,
    options: [
      { label: NONE, points: 0 },
      {
        label: {
          zh: "學校獎學金，或前 50% 且 GPA 3.0",
          en: "School scholarship, or top 50% with GPA 3.0",
          id: "Beasiswa kampus, atau 50% teratas dengan IPK 3,0",
          vi: "Học bổng của trường, hoặc top 50% và GPA 3.0",
          th: "ทุนมหาวิทยาลัย หรือ 50% แรกและ GPA 3.0",
        },
        points: 5,
      },
      {
        label: {
          zh: "政府獎學金，或前 30%",
          en: "Government scholarship, or top 30%",
          id: "Beasiswa pemerintah, atau 30% teratas",
          vi: "Học bổng chính phủ, hoặc top 30%",
          th: "ทุนรัฐบาล หรือ 30% แรก",
        },
        points: 20,
      },
    ],
  },
];

const TOTAL_MAX = ITEMS.reduce((sum, item) => sum + item.max, 0);

/** 介面文字。函式型的用來帶入分數。 */
const UI = {
  title: {
    zh: "評點制簡易計算機",
    en: "Quick point calculator",
    id: "Kalkulator poin singkat",
    vi: "Máy tính điểm nhanh",
    th: "เครื่องคำนวณคะแนนแบบย่อ",
  },
  hint: {
    zh: "每一項選最符合你的情況，總分即時更新",
    en: "Pick what fits you best for each item. Your total updates instantly.",
    id: "Pilih yang paling sesuai untuk tiap item. Total poin langsung diperbarui.",
    vi: "Chọn mục phù hợp nhất với bạn. Tổng điểm cập nhật ngay.",
    th: "เลือกตัวเลือกที่ตรงกับคุณที่สุดในแต่ละหัวข้อ คะแนนรวมจะอัปเดตทันที",
  },
  more: {
    zh: "看每一項的認定方式與文件 →",
    en: "How each item is assessed, and documents →",
    id: "Cara penilaian tiap item dan dokumennya →",
    vi: "Cách xét từng mục và giấy tờ cần có →",
    th: "วิธีพิจารณาแต่ละหัวข้อและเอกสาร →",
  },
  pdf: { zh: "下載 PDF", en: "Download PDF", id: "Unduh PDF", vi: "Tải PDF", th: "ดาวน์โหลด PDF" },
  pdfHint: {
    zh: "會開啟列印視窗，目的地選「另存為 PDF」",
    en: "Opens the print dialog. Choose “Save as PDF” as the destination.",
    id: "Membuka jendela cetak. Pilih “Simpan sebagai PDF” sebagai tujuan.",
    vi: "Mở hộp thoại in. Chọn “Lưu dưới dạng PDF” làm đích.",
    th: "จะเปิดหน้าต่างพิมพ์ ให้เลือกปลายทางเป็น “บันทึกเป็น PDF”",
  },
  note: {
    zh: "自我評估用，實際點數與文件以勞動部審查為準。",
    en: "For self-assessment only. The Ministry of Labor decides the actual points and documents.",
    id: "Hanya untuk penilaian mandiri. Poin dan dokumen ditentukan oleh Kementerian Tenaga Kerja.",
    vi: "Chỉ để tự đánh giá. Điểm và giấy tờ thực tế do Bộ Lao động thẩm định.",
    th: "ใช้ประเมินตนเองเท่านั้น คะแนนและเอกสารจริงขึ้นอยู่กับการพิจารณาของกระทรวงแรงงาน",
  },
  pdfTitle: {
    zh: "評點制自我評估結果",
    en: "Point system self-assessment",
    id: "Hasil penilaian mandiri sistem poin",
    vi: "Kết quả tự đánh giá hệ thống điểm",
    th: "ผลการประเมินตนเองตามระบบคะแนน",
  },
  totalRow: { zh: "合計", en: "Total", id: "Total", vi: "Tổng", th: "รวม" },
  pdfNote: {
    zh: "本表為自我評估，不是官方審查結果，實際點數與應備文件以勞動部審查為準。評點制須由雇主申請。每一項的認定方式與文件：",
    en: "This is a self-assessment, not an official review. The Ministry of Labor decides the actual points and required documents. Only the employer can apply under the point system. How each item is assessed: ",
    id: "Ini penilaian mandiri, bukan hasil peninjauan resmi. Poin dan dokumen yang diperlukan ditentukan oleh Kementerian Tenaga Kerja. Pengajuan sistem poin harus dilakukan oleh pemberi kerja. Cara penilaian tiap item: ",
    vi: "Đây là bảng tự đánh giá, không phải kết quả thẩm định chính thức. Điểm và giấy tờ thực tế do Bộ Lao động quyết định. Hồ sơ hệ thống điểm phải do chủ sử dụng lao động nộp. Cách xét từng mục: ",
    th: "นี่คือการประเมินตนเอง ไม่ใช่ผลการพิจารณาอย่างเป็นทางการ คะแนนและเอกสารจริงขึ้นอยู่กับกระทรวงแรงงาน ระบบคะแนนต้องให้นายจ้างเป็นผู้ยื่น วิธีพิจารณาแต่ละหัวข้อ: ",
  },
  popupBlocked: {
    zh: "瀏覽器擋下了新視窗，請允許彈出視窗後再試一次。",
    en: "Your browser blocked the new window. Please allow pop-ups and try again.",
    id: "Browser memblokir jendela baru. Izinkan pop-up lalu coba lagi.",
    vi: "Trình duyệt đã chặn cửa sổ mới. Hãy cho phép cửa sổ bật lên rồi thử lại.",
    th: "เบราว์เซอร์บล็อกหน้าต่างใหม่ โปรดอนุญาตป๊อปอัปแล้วลองอีกครั้ง",
  },
} satisfies Record<string, Text>;

const pointsUnit = (lang: Lang, n: number): string =>
  ({ zh: `${n} 分`, en: `${n} pts`, id: `${n} poin`, vi: `${n} điểm`, th: `${n} คะแนน` })[lang];

const statusText = (lang: Lang, total: number): string => {
  const gap = PASS - total;
  if (gap <= 0) {
    return {
      zh: `已達 ${PASS} 分門檻`,
      en: `You've reached the ${PASS}-point threshold`,
      id: `Sudah mencapai batas ${PASS} poin`,
      vi: `Đã đạt ngưỡng ${PASS} điểm`,
      th: `ถึงเกณฑ์ ${PASS} คะแนนแล้ว`,
    }[lang];
  }
  return {
    zh: `距離 ${PASS} 分門檻還差 ${gap} 分`,
    en: `${gap} points short of the ${PASS}-point threshold`,
    id: `Kurang ${gap} poin lagi untuk mencapai ${PASS} poin`,
    vi: `Còn thiếu ${gap} điểm để đạt ngưỡng ${PASS} điểm`,
    th: `ยังขาดอีก ${gap} คะแนนจากเกณฑ์ ${PASS} คะแนน`,
  }[lang];
};

const DATE_LOCALE: Record<Lang, string> = { zh: "zh-TW", en: "en-US", id: "id-ID", vi: "vi-VN", th: "th-TH" };

function detectLang(): Lang {
  const code = document.documentElement.lang.slice(0, 2).toLowerCase();
  return (["en", "id", "vi", "th"] as const).find((l) => l === code) ?? "zh";
}

export function initPointsCalculators(root: ParentNode = document): void {
  const lang = detectLang();
  root.querySelectorAll<HTMLElement>(".points-calculator").forEach((box) => {
    if (box.dataset.enhanced) return;
    box.dataset.enhanced = "true";
    const fullUrl = box.dataset.fullUrl ?? "https://wport.me/services/points-calculator";

    box.replaceChildren();

    const head = el("div", "pc-head");
    head.append(el("p", "pc-title", UI.title[lang]), el("p", "pc-hint", UI.hint[lang]));

    const list = el("div", "pc-list");
    const selects: HTMLSelectElement[] = ITEMS.map((item) => {
      const row = el("label", "pc-row");
      const name = el("span", "pc-label", item.label[lang]);
      const select = document.createElement("select");
      select.className = "pc-select";
      select.name = item.key;
      item.options.forEach((opt, i) => {
        const o = document.createElement("option");
        o.value = String(i);
        const pts = pointsUnit(lang, opt.points);
        o.textContent = lang === "zh" ? `${opt.label[lang]}（${pts}）` : `${opt.label[lang]} (${pts})`;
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
    more.textContent = UI.more[lang];
    const pdf = document.createElement("button");
    pdf.type = "button";
    pdf.className = "pc-pdf";
    pdf.textContent = UI.pdf[lang];
    pdf.title = UI.pdfHint[lang];
    foot.append(more, pdf);

    box.append(head, list, result, foot, el("p", "pc-note", UI.note[lang]));

    const picked = () => ITEMS.map((item, i) => item.options[Number(selects[i].value)]);
    const total = () => picked().reduce((sum, o) => sum + o.points, 0);

    const update = () => {
      const t = total();
      const strong = document.createElement("strong");
      strong.textContent = String(t);
      score.replaceChildren(strong, ` / ${pointsUnit(lang, TOTAL_MAX)}`);
      fill.style.width = `${Math.min(100, (t / TOTAL_MAX) * 100)}%`;
      box.classList.toggle("is-pass", t >= PASS);
      status.textContent = statusText(lang, t);
    };

    selects.forEach((s) => s.addEventListener("change", update));
    pdf.addEventListener("click", () => openPrintable(lang, picked(), total(), fullUrl));
    update();
  });
}

/** 開一頁只有結果摘要的頁面並叫出列印視窗（使用者選「另存為 PDF」）。 */
function openPrintable(lang: Lang, picked: Option[], total: number, fullUrl: string): void {
  const passed = total >= PASS;
  const date = new Date().toLocaleDateString(DATE_LOCALE[lang]);
  const rows = ITEMS.map(
    (item, i) =>
      `<tr><th>${esc(item.label[lang])}</th><td>${esc(picked[i].label[lang])}</td><td class="n">${picked[i].points} / ${item.max}</td></tr>`
  ).join("");
  const logo = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, "")}/wport.svg`, window.location.origin).href;

  const page = `<!doctype html><html lang="${DATE_LOCALE[lang]}"><head><meta charset="utf-8">
<title>${esc(UI.pdfTitle[lang])} ${date}</title>
<style>
  @page { size: A4; margin: 18mm; }
  body { font-family: "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", "Noto Sans Thai", "Thonburi", sans-serif; color: #2E2E2E; margin: 0; }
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
<h1>${esc(UI.pdfTitle[lang])}</h1>
<p class="total"><b>${total}</b> / ${esc(pointsUnit(lang, TOTAL_MAX))} · ${esc(statusText(lang, total))}</p>
<table><tbody>${rows}</tbody><tfoot><tr><td></td><td>${esc(UI.totalRow[lang])}</td><td class="n">${total} / ${TOTAL_MAX}</td></tr></tfoot></table>
<p class="note">${esc(UI.pdfNote[lang])}${esc(fullUrl)}</p>
<script>window.onload = function () { window.focus(); window.print(); };</${"script"}>
</body></html>`;
  const url = URL.createObjectURL(new Blob([page], { type: "text/html" }));
  const win = window.open(url, "_blank");
  if (!win) window.alert(UI.popupBlocked[lang]);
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
