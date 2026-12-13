import { approvedAdSenseOrigin } from "./adsense";

const approvedNetlifySite = "66aedb4c-b210-45ca-b775-d338d4077dc6";

/** Read-only Netlify metadata is checked during static export, before enabling the client integration. */
export function isAdSenseProductionBuild(env: Readonly<Record<string, string | undefined>>) {
  return env.NODE_ENV === "production"
    && env.NETLIFY === "true"
    && env.CONTEXT === "production"
    && env.SITE_ID === approvedNetlifySite
    && env.BRANCH === "main"
    && (env.URL === approvedAdSenseOrigin || env.URL === approvedAdSenseOrigin + "/")
    && env.PULL_REQUEST !== "true"
    && env.NETLIFY_PREVIEW_SERVER !== "true"
    && env.NEXT_PUBLIC_ADSENSE_ENABLED !== "off";
}
