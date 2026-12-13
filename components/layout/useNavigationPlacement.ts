import { useEffect, type RefObject } from "react";

const adSelector = "[data-ad-placement], .google-auto-placed, ins.adsbygoogle, iframe[id^='aswift_']";
const viewportPadding = 12;
const adClearance = 16;

export function useNavigationPlacement(
  open: boolean,
  header: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLDivElement | null>
) {
  useEffect(() => {
    const headerElement = header.current;
    const panelElement = panel.current;
    if (!open || !headerElement || !panelElement) return;

    const view = window.visualViewport;
    const protectedAds = new Set<HTMLElement>();
    const observedAds = new Set<HTMLElement>();
    let frame = 0;
    const resize = new ResizeObserver(schedule);
    resize.observe(headerElement);
    const page = document.getElementById("main-content");
    if (page) resize.observe(page);

    function position() {
      frame = 0;
      if (!headerElement || !panelElement) return;
      const headerBox = headerElement.getBoundingClientRect();
      const panelBox = panelElement.getBoundingClientRect();
      const top = Math.max(headerBox.bottom + viewportPadding, (view?.offsetTop ?? 0) + viewportPadding);
      const bottom = (view ? view.offsetTop + view.height : window.innerHeight) - viewportPadding;
      const ads = [...document.querySelectorAll<HTMLElement>(adSelector)]
        .filter((ad) => !ad.parentElement?.closest(adSelector));
      const obstructions: DOMRect[] = [];

      for (const ad of ads) {
        if (!observedAds.has(ad)) {
          resize.observe(ad);
          observedAds.add(ad);
        }
        if (!ad.inert) {
          // A dismissal near an ad must never activate the creative behind the menu.
          ad.inert = true;
          protectedAds.add(ad);
        }
        const box = ad.getBoundingClientRect();
        if (box.height && box.width && box.left - adClearance < panelBox.right && box.right + adClearance > panelBox.left) {
          obstructions.push(box);
        }
      }

      const clearAreas: Array<{ start: number; height: number }> = [];
      let start = top;
      obstructions.sort((a, b) => a.top - b.top);
      for (const box of obstructions) {
        if (box.bottom + adClearance <= start || box.top - adClearance >= bottom) continue;
        if (box.top - adClearance > start) clearAreas.push({ start, height: box.top - adClearance - start });
        start = Math.max(start, box.bottom + adClearance);
      }
      if (start < bottom) clearAreas.push({ start, height: bottom - start });
      // Prefer the slot nearest the trigger when there is room for search and links.
      const area = clearAreas.find(({ height }) => height >= 280)
        ?? clearAreas.reduce<{ start: number; height: number }>(
          (largest, next) => next.height > largest.height ? next : largest,
          { start: top, height: 0 }
        );
      // Resolve the absolute offset against the positioned header shell.
      const containingBlock = panelElement.offsetParent?.getBoundingClientRect() ?? headerBox;
      panelElement.style.setProperty("--menu-top", `${area.start - containingBlock.top}px`);
      panelElement.style.setProperty("--menu-height", `${area.height}px`);
      panelElement.dataset.positioned = "";
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(position);
    }

    const mutation = new MutationObserver(schedule);
    mutation.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    view?.addEventListener("resize", schedule);
    view?.addEventListener("scroll", schedule);
    position();

    return () => {
      resize.disconnect();
      mutation.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
      view?.removeEventListener("resize", schedule);
      view?.removeEventListener("scroll", schedule);
      window.cancelAnimationFrame(frame);
      for (const ad of protectedAds) ad.inert = false;
      delete panelElement.dataset.positioned;
      panelElement.style.removeProperty("--menu-top");
      panelElement.style.removeProperty("--menu-height");
    };
  }, [open, header, panel]);
}
