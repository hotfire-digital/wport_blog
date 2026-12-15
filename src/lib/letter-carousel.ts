/**
 * 文章內多頁圖片（例如政府回函）的左右滑動輪播。
 *
 * Markdown 裡這樣寫：
 *
 *   <div class="letter-carousel" role="region" aria-label="回函原文，共 2 頁，可左右滑動">
 *   <figure>…第 1 頁…</figure>
 *   <figure>…第 2 頁…</figure>
 *   </div>
 *
 * 手機直接左右滑（CSS scroll-snap）；這支程式再補上一前一後按鈕與頁碼，讓電腦滑鼠也能切換。
 * 沒有 JS 時仍可用觸控板或捲軸左右捲動。
 */
export function initLetterCarousels(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(".letter-carousel").forEach((track) => {
    if (track.dataset.enhanced) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>(":scope > figure"));
    if (slides.length < 2) return;
    track.dataset.enhanced = "true";

    const wrap = document.createElement("div");
    wrap.className = "letter-carousel-wrap";
    track.replaceWith(wrap);
    wrap.append(track);

    const nav = document.createElement("div");
    nav.className = "letter-carousel-nav";
    const prev = button("‹", "上一頁");
    const next = button("›", "下一頁");
    const counter = document.createElement("span");
    counter.className = "letter-carousel-count";
    counter.setAttribute("aria-live", "polite");
    nav.append(prev, counter, next);
    wrap.append(nav);

    const current = () => Math.round(track.scrollLeft / track.clientWidth);
    const go = (i: number) => {
      const target = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: target * track.clientWidth, behavior: "smooth" });
    };
    const update = () => {
      const i = current();
      counter.textContent = `${i + 1} / ${slides.length}`;
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    };

    prev.addEventListener("click", () => go(current() - 1));
    next.addEventListener("click", () => go(current() + 1));
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    window.addEventListener("resize", update);
    update();
  });
}

function button(label: string, ariaLabel: string): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "letter-carousel-btn";
  b.textContent = label;
  b.setAttribute("aria-label", ariaLabel);
  return b;
}
