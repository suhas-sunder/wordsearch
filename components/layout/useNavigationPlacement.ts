import { useLayoutEffect, type RefObject } from "react";

const providerUnits = "ins.adsbygoogle, iframe[id^='aswift_'], iframe[name^='aswift_'], iframe[id^='google_ads_iframe_']";
const adSelector = `[data-ad-placement], .google-auto-placed, ${providerUnits}`;
const unfilledAds = '[data-ad-status="unfilled"], [data-ad-status="unfill-optimized"]';
const headerGap = 8;
const viewportPadding = 12;
const minimumPanelHeight = 112;

function canDisplayAd(element: HTMLElement) {
  if (element.closest(unfilledAds)) return false;
  if (element.matches(providerUnits) || element.matches('[data-ad-status="filled"], [data-ad-status="pending"]')) return true;
  if (element.dataset.adMode === "placeholder") return false;

  const units = element.querySelectorAll<HTMLElement>(providerUnits);
  // Keep a live wrapper protected until its units have reported an empty state.
  return units.length === 0 || Array.from(units).some((unit) => !unit.closest(unfilledAds));
}

function searchOverlayBounds(header: HTMLElement, ads: Iterable<HTMLElement>) {
  const view = window.visualViewport;
  const left = view?.offsetLeft ?? 0;
  const right = left + (view?.width ?? document.documentElement.clientWidth);
  const viewportTop = view?.offsetTop ?? 0;
  const bottom = viewportTop + (view?.height ?? window.innerHeight);
  const headerBox = header.getBoundingClientRect();
  const top = headerBox.bottom;
  const panelHeight = bottom - top - headerGap - viewportPadding;
  if (headerBox.top < viewportTop - 1 || panelHeight < minimumPanelHeight) return null;

  // Protect ads across the visible page, including side rails and anchors near the header.
  for (const ad of ads) {
    if (!canDisplayAd(ad)) continue;
    const box = ad.getBoundingClientRect();
    if (box.width > 0 && box.height > 0 && box.bottom > viewportTop && box.top < bottom && box.right > left && box.left < right
      && getComputedStyle(ad).visibility === "visible") return null;
  }
  return { top, panelHeight };
}

export function canOpenSearchOverlay(header: HTMLElement) {
  return searchOverlayBounds(header, document.querySelectorAll<HTMLElement>(adSelector)) !== null;
}

export function useNavigationPlacement(
  open: boolean,
  header: RefObject<HTMLElement | null>,
  menu: RefObject<HTMLDetailsElement | null>,
  onUnavailable: () => void
) {
  useLayoutEffect(() => {
    const headerElement = header.current;
    const menuElement = menu.current;
    if (!open || !headerElement || !menuElement) return;

    const view = window.visualViewport;
    const observedAds = new Set<HTMLElement>();
    const resize = new ResizeObserver(update);
    resize.observe(headerElement);
    resize.observe(document.body);

    const mutation = new MutationObserver((records) => {
      if (records.some(({ type, target }) => type === "childList"
        || (target instanceof HTMLElement && target.closest(adSelector)))) update();
    });
    mutation.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style", "hidden", "data-ad-mode", "data-ad-status", "id", "name"]
    });

    function update() {
      if (!headerElement || !menuElement?.open) return;
      const ads = document.querySelectorAll<HTMLElement>(adSelector);
      for (const ad of ads) {
        if (observedAds.has(ad)) continue;
        observedAds.add(ad);
        resize.observe(ad);
      }

      const bounds = searchOverlayBounds(headerElement, ads);
      if (!bounds) {
        // Remove the backdrop synchronously when an ad enters the covered area.
        delete menuElement.dataset.overlayReady;
        onUnavailable();
        return;
      }

      menuElement.style.setProperty("--menu-backdrop-top", `${bounds.top}px`);
      menuElement.style.setProperty("--menu-height", `${bounds.panelHeight}px`);
      menuElement.dataset.overlayReady = "";
    }

    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    view?.addEventListener("resize", update);
    view?.addEventListener("scroll", update);
    update();

    return () => {
      resize.disconnect();
      mutation.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
      view?.removeEventListener("resize", update);
      view?.removeEventListener("scroll", update);
      delete menuElement.dataset.overlayReady;
      menuElement.style.removeProperty("--menu-backdrop-top");
      menuElement.style.removeProperty("--menu-height");
    };
  }, [open, header, menu, onUnavailable]);
}
