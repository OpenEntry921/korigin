import "./styles/showcase.css";
export function start(root: HTMLElement) {
  const cards = Array.from(root.querySelectorAll<HTMLElement>(".slide"));
  const deck = root.querySelector<HTMLElement>(".deck")!;
  const [prev, play, next] = deck.querySelectorAll("button");
  const counter = deck.querySelector<HTMLElement>(".counter")!;
  const bar = deck.querySelector<HTMLElement>(".track div")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let index = 0,
    request = 0,
    ready = false,
    visible = false,
    hover = false,
    paused = motion.matches;
  let timer: number | undefined,
    started = 0,
    elapsed = 0;
  let touch: Touch | undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  function sync() {
    const duration = Number(cards[index].dataset.ms);
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
      elapsed = Math.min(duration, elapsed + performance.now() - started);
    }
    play.textContent = paused ? "▶︎" : "Ⅱ";
    play.setAttribute(
      "aria-label",
      (paused ? play.dataset.play : play.dataset.pause)!,
    );
    counter.setAttribute("aria-live", paused ? "polite" : "off");
    bar.style.transition = "none";
    bar.style.transform = "scaleX(" + elapsed / duration + ")";
    if (!ready || paused || hover || touch || document.hidden || !visible)
      return;
    started = performance.now();
    bar.getBoundingClientRect();
    bar.style.transition = "transform " + (duration - elapsed) + "ms linear";
    bar.style.transform = "scaleX(1)";
    timer = window.setTimeout(() => move(1), duration - elapsed);
  }
  const loaded = new Map<number, Promise<boolean>>();
  function prepare(i: number) {
    if (!loaded.has(i))
      loaded.set(
        i,
        (async () => {
          const img = cards[i].querySelector("img")!;
          if (img.parentElement!.classList.contains("portrait"))
            img.parentElement!.style.setProperty(
              "--photo",
              "url(" + img.dataset.src + ")",
            );
          if (!img.hasAttribute("src")) img.src = img.dataset.src!;
          try {
            await img.decode();
          } catch {
            img.parentElement!.classList.remove("scene", "portrait");
            img.src = img.dataset.fallback!;
            try {
              await img.decode();
            } catch {
              img.hidden = true;
              return false;
            }
          }
          return true;
        })(),
      );
    return loaded.get(i)!;
  }
  async function move(step: number) {
    const ticket = ++request;
    ready = false;
    sync();
    let target = index;
    for (let attempts = 0; attempts < cards.length; attempts++) {
      target = (target + step + cards.length) % cards.length;
      const ok = await prepare(target);
      if (ticket !== request) return;
      if (ok) {
        cards[index].inert = true;
        index = target;
        cards[index].inert = false;
        counter.textContent = pad(index + 1) + " / " + pad(cards.length);
        elapsed = 0;
        ready = true;
        sync();
        void prepare((index + 1) % cards.length);
        return;
      }
      if (!step) step = 1;
    }
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  play.onclick = () => {
    paused = !paused;
    if (!paused) hover = false;
    sync();
  };
  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      hover = true;
      sync();
    }
  });
  root.addEventListener("pointerleave", () => {
    hover = false;
    sync();
  });
  root.addEventListener("focusin", (e) => {
    if ((e.target as Element).matches(":focus-visible")) {
      paused = true;
      sync();
    }
  });
  motion.onchange = () => {
    if (motion.matches) {
      paused = true;
      sync();
    }
  };
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      sync();
    },
    { threshold: 0.25 },
  ).observe(root);
  let blockClickUntil = 0;
  root.addEventListener(
    "touchstart",
    (e) => {
      touch = e.touches[0];
      sync();
    },
    { passive: true },
  );
  root.addEventListener("touchcancel", () => {
    touch = undefined;
    sync();
  });
  root.addEventListener("touchend", (e) => {
    if (!touch) return;
    const end = e.changedTouches[0],
      dx = end.clientX - touch.clientX,
      dy = end.clientY - touch.clientY;
    touch = undefined;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      blockClickUntil = performance.now() + 350;
      void move(dx < 0 ? 1 : -1);
    } else sync();
  });
  root.addEventListener(
    "click",
    (e) => {
      if (performance.now() < blockClickUntil && e.detail) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  deck.hidden = false;
  void move(0);
}
