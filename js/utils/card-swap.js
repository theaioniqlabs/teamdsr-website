import { prefersReducedMotion } from "./reveal.js";

function makeSlot(i, { dx, dy, dz, total }) {
  return {
    x: i * dx,
    y: -i * dy,
    z: -i * dz,
    zIndex: total - i,
  };
}

function poseTransform(slot, skew) {
  return `translate(-50%, -50%) translate3d(${slot.x}px, ${slot.y}px, ${slot.z}px) skewY(${skew}deg)`;
}

function lerpSlot(a, b, t) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
    zIndex: b.zIndex,
  };
}

function announce(root, cards, order) {
  const live = root.querySelector("[data-card-swap-live]");
  const front = cards[order[0]];
  if (!live || !front) return;
  const label = front.querySelector(".card-swap__title")?.textContent?.trim();
  if (label) live.textContent = label;
}

/**
 * 3D stacked card swap (vanilla port of React Bits CardSwap).
 * @returns {() => void} destroy
 */
export function initCardSwap(root, options = {}) {
  if (!root) return () => {};

  const stage = root.querySelector(".card-swap__stage") || root;
  const cards = Array.from(root.querySelectorAll("[data-card-swap-item]"));
  if (!cards.length) return () => {};

  const settings = {
    dx: options.cardDistance ?? 0,
    dy: options.verticalDistance ?? 38,
    dz: options.depth ?? 100,
    skew: options.skewAmount ?? 0,
    dim: options.dim ?? 0.3,
    delay: options.delay ?? 5200,
    drop: options.dropDistance ?? 200,
    duration: options.duration ?? 1200,
  };

  const reduced = prefersReducedMotion();
  const ease = "cubic-bezier(0.4, 0, 0.15, 1)";
  const settle = 860;
  let order = cards.map((_, i) => i);
  let timer = null;
  let busy = false;
  let paused = false;
  let inView = true;
  let destroyed = false;
  let running = [];
  let drag = null;

  function writeShade(el, position) {
    const shade = el.querySelector("[data-card-swap-shade]");
    if (!shade) return;
    const t = cards.length <= 1 ? 0 : Math.max(0, Math.min(1, position / (cards.length - 1)));
    shade.style.opacity = String(settings.dim * t);
  }

  function place() {
    const total = cards.length;
    order.forEach((idx, i) => {
      const el = cards[idx];
      const slot = makeSlot(i, { ...settings, total });
      el.style.zIndex = String(slot.zIndex);
      el.style.transform = poseTransform(slot, settings.skew);
      el.toggleAttribute("data-front", i === 0);
      writeShade(el, i);
    });
    announce(root, cards, order);
  }

  function clearAnims() {
    running.forEach((anim) => {
      try {
        anim.cancel();
      } catch {
        /* ignore */
      }
    });
    running = [];
  }

  function tweenTo(el, to, delay = 0, ms = settings.duration) {
    const next = poseTransform(to, settings.skew);
    if (typeof el.animate !== "function") {
      el.style.transform = next;
      return Promise.resolve();
    }
    const from = getComputedStyle(el).transform;
    const anim = el.animate([{ transform: from === "none" ? next : from }, { transform: next }], {
      duration: ms,
      delay,
      easing: ease,
      fill: "forwards",
    });
    running.push(anim);
    return anim.finished.catch(() => {});
  }

  function schedule() {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
    if (destroyed || reduced || paused || busy || drag || !inView || cards.length < 2) return;
    if (document.visibilityState === "hidden") return;
    timer = window.setTimeout(() => {
      timer = null;
      swap(1);
    }, settings.delay);
  }

  function isPointerPaused(pointerType) {
    if (pointerType === "touch") return false;
    return root.matches(":hover") || root.contains(document.activeElement);
  }

  async function swap(direction = 1) {
    if (destroyed || busy || cards.length < 2) return;
    const total = cards.length;

    if (reduced) {
      order =
        direction > 0
          ? [...order.slice(1), order[0]]
          : [order[order.length - 1], ...order.slice(0, -1)];
      place();
      return;
    }

    busy = true;
    clearAnims();

    const waits = [];

    if (direction > 0) {
      const frontIdx = order[0];
      const rest = order.slice(1);
      const frontEl = cards[frontIdx];
      const from = makeSlot(0, { ...settings, total });
      const drop = { ...from, y: from.y + settings.drop, zIndex: total + 2 };

      frontEl.style.zIndex = String(drop.zIndex);
      writeShade(frontEl, 0);
      waits.push(tweenTo(frontEl, drop));

      rest.forEach((idx, i) => {
        const el = cards[idx];
        const end = makeSlot(i, { ...settings, total });
        el.style.zIndex = String(end.zIndex);
        writeShade(el, i);
        waits.push(tweenTo(el, end, 140 + i * 110));
      });

      await Promise.all(waits);
      if (destroyed) return;
      clearAnims();
      order = [...rest, frontIdx];
    } else {
      const backIdx = order[total - 1];
      const rest = order.slice(0, -1);
      const backEl = cards[backIdx];
      const front = makeSlot(0, { ...settings, total });
      const enterFrom = {
        ...front,
        y: front.y + settings.drop,
        zIndex: total + 2,
      };

      backEl.style.zIndex = String(enterFrom.zIndex);
      backEl.style.transform = poseTransform(enterFrom, settings.skew);
      writeShade(backEl, 0);
      waits.push(tweenTo(backEl, front, 0, settings.duration + 80));

      rest.forEach((idx, i) => {
        const el = cards[idx];
        const end = makeSlot(i + 1, { ...settings, total });
        el.style.zIndex = String(end.zIndex);
        writeShade(el, i + 1);
        waits.push(tweenTo(el, end, 120 + i * 90));
      });

      await Promise.all(waits);
      if (destroyed) return;
      clearAnims();
      order = [backIdx, ...rest];
    }

    place();
    busy = false;
    schedule();
  }

  function snapBack() {
    if (destroyed) {
      busy = false;
      return;
    }
    busy = true;
    clearAnims();
    const total = cards.length;
    const waits = order.map((idx, i) => {
      const el = cards[idx];
      const end = makeSlot(i, { ...settings, total });
      el.style.zIndex = String(end.zIndex);
      writeShade(el, i);
      return tweenTo(el, end, i * 40, settle);
    });
    Promise.all(waits).then(() => {
      if (destroyed) return;
      clearAnims();
      place();
      busy = false;
      schedule();
    });
  }

  function applyDrag(dx, dy) {
    const total = cards.length;
    const progress = Math.min(1, Math.hypot(dx, dy) / 128);
    const front = cards[order[0]];
    const from = makeSlot(0, { ...settings, total });
    front.style.zIndex = String(total + 2);
    front.style.transform = poseTransform(
      {
        ...from,
        x: from.x + dx * 0.9,
        y: from.y + dy * 0.5 + Math.abs(dx) * 0.1,
      },
      settings.skew
    );
    writeShade(front, 0);

    order.slice(1).forEach((idx, i) => {
      const start = makeSlot(i + 1, { ...settings, total });
      const end = makeSlot(i, { ...settings, total });
      const el = cards[idx];
      const slot = lerpSlot(start, end, progress);
      el.style.zIndex = String(Math.round(start.zIndex + (end.zIndex - start.zIndex) * progress));
      el.style.transform = poseTransform(slot, settings.skew);
      writeShade(el, i + 1 - progress);
    });
  }

  function pause() {
    paused = true;
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function resume() {
    if (drag) return;
    paused = false;
    schedule();
  }

  function onPointerDown(event) {
    if (destroyed || busy || reduced || cards.length < 2 || drag) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pause();
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
      locked: null,
      captured: false,
      type: event.pointerType,
    };
  }

  function onPointerMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const now = performance.now();
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const dt = Math.max(16, now - drag.lastT);
    drag.vx = (event.clientX - drag.lastX) / dt;
    drag.vy = (event.clientY - drag.lastY) / dt;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastT = now;

    if (!drag.locked) {
      if (Math.hypot(dx, dy) < 12) return;
      drag.locked = Math.abs(dx) >= Math.abs(dy) * 0.85 ? "x" : "y";
      if (drag.locked === "y" && drag.type !== "mouse") {
        drag = null;
        resume();
        return;
      }
      root.classList.add("is-dragging");
      try {
        stage.setPointerCapture(event.pointerId);
        drag.captured = true;
      } catch {
        /* capture is best-effort */
      }
    }

    if (event.cancelable) event.preventDefault();
    applyDrag(dx, dy);
  }

  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = (Number.isFinite(event.clientX) ? event.clientX : drag.lastX) - drag.x;
    const dy = (Number.isFinite(event.clientY) ? event.clientY : drag.lastY) - drag.y;
    const locked = drag.locked;
    const vx = drag.vx;
    const vy = drag.vy;
    const type = drag.type;
    const captured = drag.captured;
    drag = null;
    root.classList.remove("is-dragging");
    if (captured) {
      try {
        stage.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
    }

    paused = isPointerPaused(type);

    if (!locked) {
      schedule();
      return;
    }

    const dist = locked === "x" ? dx : dy;
    const vel = locked === "x" ? vx : vy;
    const goNext = locked === "x" ? dist < -42 || vel < -0.32 : dist > 48 || vel > 0.32;
    const goPrev = locked === "x" ? dist > 42 || vel > 0.32 : dist < -48 || vel < -0.32;

    if (goNext) swap(1);
    else if (goPrev) swap(-1);
    else snapBack();
  }

  function onKey(event) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      swap(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      swap(-1);
    }
  }

  function onVisibility() {
    if (document.visibilityState === "hidden") pause();
    else if (!root.matches(":hover") && document.activeElement !== root) resume();
    else schedule();
  }

  function onFocusOut(event) {
    if (!root.contains(event.relatedTarget)) resume();
  }

  place();

  stage.addEventListener("pointerdown", onPointerDown);
  stage.addEventListener("pointermove", onPointerMove, { passive: false });
  stage.addEventListener("pointerup", finishDrag);
  stage.addEventListener("pointercancel", finishDrag);
  root.addEventListener("pointerenter", pause);
  root.addEventListener("pointerleave", resume);
  root.addEventListener("focusin", pause);
  root.addEventListener("focusout", onFocusOut);
  root.addEventListener("keydown", onKey);
  document.addEventListener("visibilitychange", onVisibility);

  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver((entries) => {
      inView = entries[entries.length - 1]?.isIntersecting ?? true;
      if (inView) schedule();
      else if (timer) {
        window.clearTimeout(timer);
        timer = null;
      }
    });
    io.observe(root);
  }

  if (!reduced) schedule();

  return function destroy() {
    destroyed = true;
    busy = false;
    drag = null;
    if (timer) window.clearTimeout(timer);
    clearAnims();
    io?.disconnect();
    root.classList.remove("is-dragging");
    stage.removeEventListener("pointerdown", onPointerDown);
    stage.removeEventListener("pointermove", onPointerMove);
    stage.removeEventListener("pointerup", finishDrag);
    stage.removeEventListener("pointercancel", finishDrag);
    root.removeEventListener("pointerenter", pause);
    root.removeEventListener("pointerleave", resume);
    root.removeEventListener("focusin", pause);
    root.removeEventListener("focusout", onFocusOut);
    root.removeEventListener("keydown", onKey);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
