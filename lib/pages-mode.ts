// Vite's Pages build sets this flag; the existing Worker build stays unchanged.
declare const __CHANNEL42_PAGES__: boolean;
export const pagesMode = typeof __CHANNEL42_PAGES__ !== "undefined" && __CHANNEL42_PAGES__;

export function publicAsset(path: string) {
  return pagesMode && path.startsWith("/") && !path.startsWith("//")
    ? "." + path
    : path;
}
