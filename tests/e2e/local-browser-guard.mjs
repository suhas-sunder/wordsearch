/** Intercept external requests before opening a local page, including no-JS cases. */
export async function guardLocalRequests(context, base, { adScript = "" } = {}) {
  const origin = new URL(base).origin;
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    if (url.hostname === "pagead2.googlesyndication.com" && url.pathname === "/pagead/js/adsbygoogle.js") {
      return route.fulfill({ contentType: "application/javascript", body: adScript });
    }
    return route.abort();
  });
}
