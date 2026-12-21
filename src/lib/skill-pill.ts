// One highlight that slides to the current skill tab, like a segmented control. The tabs work without it: until a
// pill exists, the current tab styles itself. The last position is kept for the next page so a tab that is a real
// link (the player pages) still glides from the old tab to the new one.
const KEY = "skill-pill";

function setup(nav: HTMLElement) {
  if (nav.querySelector(".skill-pill")) return;
  const pill = document.createElement("span");
  pill.className = "skill-pill";
  pill.setAttribute("aria-hidden", "true");
  nav.append(pill);
  const label = nav.getAttribute("aria-label") ?? "";

  const rect = () => {
    const a = nav.querySelector<HTMLElement>("a[aria-current]");
    return a ? { x: a.offsetLeft, y: a.offsetTop, w: a.offsetWidth, h: a.offsetHeight } : null;
  };
  const put = (r: { x: number; y: number; w: number; h: number }) => {
    pill.style.transform = `translate(${r.x}px, ${r.y}px)`;
    pill.style.width = `${r.w}px`;
    pill.style.height = `${r.h}px`;
  };
  const place = () => {
    const r = rect();
    if (!r) return;
    put(r);
    nav.classList.add("has-pill");
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ label, ...r }));
    } catch {}
  };

  // Start where the previous page's pill was, then slide to this page's tab.
  let from: { label: string; x: number; y: number; w: number; h: number } | null = null;
  try {
    from = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {}
  const now = rect();
  if (from && from.label === label && now && (from.x !== now.x || from.w !== now.w)) {
    pill.style.transition = "none";
    put(from);
    nav.classList.add("has-pill");
    pill.getBoundingClientRect();
    pill.style.transition = "";
    requestAnimationFrame(place);
  } else {
    pill.style.transition = "none";
    place();
    pill.getBoundingClientRect();
    pill.style.transition = "";
  }

  new MutationObserver(place).observe(nav, { attributes: true, attributeFilter: ["aria-current"], subtree: true });
  addEventListener("resize", () => {
    pill.style.transition = "none";
    place();
    pill.getBoundingClientRect();
    pill.style.transition = "";
  });
  document.fonts?.ready.then(() => {
    pill.style.transition = "none";
    place();
    pill.getBoundingClientRect();
    pill.style.transition = "";
  });
}

const init = () => document.querySelectorAll<HTMLElement>(".skill-tabs").forEach(setup);
init();
// The player pages draw their tabs from a script after load.
new MutationObserver(init).observe(document.body, { childList: true, subtree: true });
