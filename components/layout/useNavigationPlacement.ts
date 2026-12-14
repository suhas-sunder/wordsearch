import { useLayoutEffect, type RefObject } from "react";

const providerAds = ".google-auto-placed, ins.adsbygoogle, iframe[id^='aswift_']";
const adSelector = `[data-ad-placement], ${providerAds}`;
const viewportPadding = 12;
const headerGap = 8;
const adClearance = 16;

function cutout(x: number, y: number, width: number, height: number) {
  return `M${x} ${y}h${width}v${height}h${-width}Z`;
}

function canDisplayAd(element: HTMLElement): boolean {
  const status = element.dataset.adStatus;
  if (status === "unfilled" || status === "unfill-optimized") return false;
  if (status === "filled" || status === "pending" || element.matches(providerAds)) return true;

  const units = Array.from(element.querySelectorAll<HTMLElement>(providerAds))
    .filter((unit) => !unit.parentElement?.closest(providerAds));
  return units.length ? units.some(canDisplayAd) : element.dataset.adMode !== "placeholder";
}

export function useNavigationPlacement(
  open: boolean,
  header: RefObject<HTMLElement | null>,
  content: RefObject<HTMLDivElement | null>,
  panel: RefObject<HTMLDivElement | null>,
  scrimCutout: RefObject<SVGPathElement | null>
) {
  useLayoutEffect(() => {
    const headerElement = header.current;
    const contentElement = content.current;
    const panelElement = panel.current;
    const cutoutElement = scrimCutout.current;
    const scrim = cutoutElement?.ownerSVGElement;
    if (!open || !headerElement || !contentElement || !panelElement || !scrim || !cutoutElement) return;

    const view = window.visualViewport;
    // Keep the existing dismissal guard separate from the pointer-transparent scrim.
    const protectedAds = new Set<HTMLElement>();
    const observedAds = new Set<HTMLElement>();
    let frame = 0;
    const resize = new ResizeObserver(schedule);
    const mutation = new MutationObserver(schedule);
    resize.observe(headerElement);
    resize.observe(panelElement);
    const page = document.getElementById("main-content");
    if (page) resize.observe(page);
    scrim.dataset.positioned = "";

    function position() {
      frame = 0;
      if (!headerElement || !contentElement || !panelElement || !cutoutElement) return;
      const headerBox = headerElement.getBoundingClientRect();
      // The shell and viewport already have geometry while the disclosure is revealing.
      const shellBox = contentElement.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const top = Math.max(headerBox.bottom + headerGap, (view?.offsetTop ?? 0) + headerGap);
      const bottom = (view ? view.offsetTop + view.height : window.innerHeight) - viewportPadding;
      const adElements = [...document.querySelectorAll<HTMLElement>(adSelector)];
      const obstructions: DOMRect[] = [];
      const clearHeaderHeight = Math.min(viewportHeight, Math.max(0, Math.ceil(headerBox.bottom)));
      const cutouts = [cutout(0, 0, viewportWidth, clearHeaderHeight)];

      for (const ad of adElements) {
        if (!observedAds.has(ad)) {
          resize.observe(ad);
          mutation.observe(ad, { attributes: true, attributeFilter: ["class", "style", "hidden", "data-ad-mode", "data-ad-status"] });
          observedAds.add(ad);
        }
        if (ad.parentElement?.closest(adSelector) || !canDisplayAd(ad)) continue;
        if (!ad.inert) {
          // A dismissal near an ad must never activate the creative behind the menu.
          ad.inert = true;
          protectedAds.add(ad);
        }
        const box = ad.getBoundingClientRect();
        if (box.height && box.width) {
          if (box.left - adClearance < shellBox.right && box.right + adClearance > shellBox.left) obstructions.push(box);
          if (box.bottom > 0 && box.top < viewportHeight && box.right > 0 && box.left < viewportWidth) {
            const left = Math.floor(box.left) - 1;
            const top = Math.floor(box.top) - 1;
            cutouts.push(cutout(left, top, Math.ceil(box.right) - left + 1, Math.ceil(box.bottom) - top + 1));
          }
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
      // Use natural height whenever it fits. Otherwise use the largest safe scroll area.
      const naturalHeight = panelElement.scrollHeight + panelElement.offsetHeight - panelElement.clientHeight;
      const area = clearAreas.find(({ height }) => naturalHeight > 0 && height >= naturalHeight)
        ?? clearAreas.reduce<{ start: number; height: number }>(
          (largest, next) => next.height > largest.height ? next : largest,
          { start: top, height: 0 }
        );
      // Resolve the absolute offset against the positioned header shell.
      panelElement.style.setProperty("--menu-top", `${area.start - shellBox.top}px`);
      panelElement.style.setProperty("--menu-height", `${area.height}px`);
      panelElement.toggleAttribute("data-no-room", area.height < 24);
      panelElement.dataset.positioned = "";
      cutoutElement.setAttribute("d", cutouts.join(" "));
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(position);
    }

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
      delete scrim.dataset.positioned;
      delete panelElement.dataset.positioned;
      panelElement.style.removeProperty("--menu-top");
      panelElement.style.removeProperty("--menu-height");
    };
  }, [open, header, content, panel, scrimCutout]);
}
