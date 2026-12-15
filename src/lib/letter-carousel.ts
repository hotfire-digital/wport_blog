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
    enableMouseDrag(track, current, go);
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    window.addEventListener("resize", update);
    update();
  });
}

/**
 * 電腦用滑鼠直接拖曳圖片換頁（手機觸控本來就能滑，不經過這裡）。
 * 拖超過 1/6 寬就換到下一頁或上一頁；有拖曳時取消圖片連結的點擊，單純點一下仍會開原圖。
 */
function enableMouseDrag(track: HTMLElement, current: () => number, go: (i: number) => void): void {
  let startX = 0;
  let startScroll = 0;
  let startIndex = 0;
  let dragging = false;
  let moved = false;

  track.querySelectorAll("img").forEach((img) => (img.draggable = false));

  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    startIndex = current();
    track.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) moved = true;
    track.scrollLeft = startScroll - dx;
  });

  window.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove("is-dragging");
    const dx = e.clientX - startX;
    const threshold = track.clientWidth / 6;
    if (dx < -threshold) go(startIndex + 1);
    else if (dx > threshold) go(startIndex - 1);
    else go(startIndex);
  });

  // 拖曳結束時不要觸發圖片連結
  track.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    },
    true
  );
}

function button(label: string, ariaLabel: string): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "letter-carousel-btn";
  b.textContent = label;
  b.setAttribute("aria-label", ariaLabel);
  return b;
}
