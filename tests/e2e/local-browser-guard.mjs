const adHost = /(^|\.)(googlesyndication\.com|doubleclick\.net|googleadservices\.com|fundingchoicesmessages\.google\.com|adtrafficquality\.google|googletagservices\.com|googletagmanager\.com)$/i;
const loopback = new Set(["127.0.0.1", "localhost", "[::1]"]);

/** Blocks and records provider traffic before navigation, including when replaying a local export on a synthetic host. */
export async function guardLocalRequests(context, base, { adScript, replayOrigin } = {}) {
  const upstream = new URL(base);
  const origin = replayOrigin ? new URL(replayOrigin).origin : upstream.origin;
  if (replayOrigin && !loopback.has(upstream.hostname)) throw new Error("AdSense replay requires a loopback export");

  const adRequests = [];
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (adHost.test(url.hostname) || url.pathname.includes("/pagead/")) {
      adRequests.push(url.origin + url.pathname);
      if (typeof adScript === "string" && url.hostname === "pagead2.googlesyndication.com" && url.pathname === "/pagead/js/adsbygoogle.js") {
        return route.fulfill({ contentType: "application/javascript", body: adScript });
      }
      return route.abort();
    }
    if (url.origin !== origin) return route.abort();
    if (!replayOrigin) return route.continue();

    const localUrl = new URL(upstream.origin);
    localUrl.pathname = url.pathname;
    localUrl.search = url.search;
    const response = await fetch(localUrl, { method: request.method(), redirect: "manual", signal: AbortSignal.timeout(10_000) });
    const headers = Object.fromEntries(response.headers);
    delete headers["content-encoding"];
    delete headers["content-length"];
    const body = Buffer.from(await response.arrayBuffer());
    try {
      return await route.fulfill({ status: response.status, headers, body });
    } catch (error) {
      // Link prefetches can be canceled when a fixture closes its page.
      if (!(error instanceof Error) || error.name !== "TargetClosedError") throw error;
    }
  });
  return adRequests;
}
