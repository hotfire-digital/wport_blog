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
    const animator = createAnimator(track);
    const go = (i: number) => {
      const target = Math.max(0, Math.min(slides.length - 1, i));
      animator.to(target * track.clientWidth);
    };
    const update = () => {
      const i = current();
      counter.textContent = `${i + 1} / ${slides.length}`;
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    };

    prev.addEventListener("click", () => go(current() - 1));
    next.addEventListener("click", () => go(current() + 1));
    enableMouseDrag(track, current, go, animator);
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    window.addEventListener("resize", update);
    update();
  });
}

/**
 * 自己用 requestAnimationFrame 做換頁動畫（ease-out），比瀏覽器內建 smooth 捲動更順，
 * 動畫期間暫時關掉 scroll-snap，避免放開滑鼠瞬間被吸附「跳一下」。
 */
function createAnimator(track: HTMLElement) {
  let frame = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const to = (target: number) => {
    stop();
    const from = track.scrollLeft;
    const distance = target - from;
    if (Math.abs(distance) < 1 || reduceMotion) {
      track.scrollLeft = target;
      track.classList.remove("is-animating");
      return;
    }
    // 距離越長稍微久一點，但限制在 220–450ms 之間
    const duration = Math.min(450, Math.max(220, Math.abs(distance) * 0.6));
    const start = performance.now();
    track.classList.add("is-animating");
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      track.scrollLeft = from + distance * easeOutCubic(t);
      if (t < 1) {
        frame = requestAnimationFrame(step);
      } else {
        frame = 0;
        track.classList.remove("is-animating");
      }
    };
    frame = requestAnimationFrame(step);
  };

  return { to, stop };
}

/**
 * 電腦用滑鼠直接拖曳圖片換頁（手機觸控本來就能滑，不經過這裡）。
 * 拖超過 1/6 寬，或快速甩一下，就換到下一頁或上一頁；
 * 有拖曳時取消圖片連結的點擊，單純點一下仍會開原圖。
 */
function enableMouseDrag(
  track: HTMLElement,
  current: () => number,
  go: (i: number) => void,
  animator: { stop: () => void }
): void {
  let startX = 0;
  let startScroll = 0;
  let startIndex = 0;
  let dragging = false;
  let moved = false;
  let pendingX: number | null = null;
  let rafId = 0;
  // 最近幾筆位置，用來算放手時的速度（甩動）
  let samples: { x: number; t: number }[] = [];

  track.querySelectorAll("img").forEach((img) => (img.draggable = false));

  const applyMove = () => {
    rafId = 0;
    if (pendingX === null) return;
    track.scrollLeft = startScroll - (pendingX - startX);
  };

  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    animator.stop();
    dragging = true;
    moved = false;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    startIndex = current();
    samples = [{ x: e.clientX, t: e.timeStamp }];
    track.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    if (Math.abs(e.clientX - startX) > 5) moved = true;
    pendingX = e.clientX;
    samples.push({ x: e.clientX, t: e.timeStamp });
    if (samples.length > 5) samples.shift();
    // 每個畫面只更新一次位置，滑鼠事件再密也不會卡
    if (!rafId) rafId = requestAnimationFrame(applyMove);
  });

  const end = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    cancelAnimationFrame(rafId);
    rafId = 0;
    pendingX = null;
    track.classList.remove("is-dragging");

    const dx = e.clientX - startX;
    const first = samples[0];
    const dt = e.timeStamp - first.t;
    const velocity = dt > 0 ? (e.clientX - first.x) / dt : 0; // px/ms
    const threshold = track.clientWidth / 6;
    const flick = Math.abs(velocity) > 0.4 && Math.abs(dx) > 20;

    if (dx < -threshold || (flick && velocity < 0)) go(startIndex + 1);
    else if (dx > threshold || (flick && velocity > 0)) go(startIndex - 1);
    else go(startIndex);
  };
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);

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
