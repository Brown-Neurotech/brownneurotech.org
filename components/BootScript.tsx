import { BOOT_FLAG } from "@/lib/boot-flag";

// Runs while the HTML is parsed, before first paint:
//  - `data-js` lets CSS hide scroll-reveal content only when scripts are running
//    (removed again if the page hasn't hydrated after 12s, so nothing stays hidden)
//  - The first homepage visit animates the electrodes in the hero itself.
const SCRIPT = `(function () {
  var d = document.documentElement;
  d.dataset.js = "";
  setTimeout(function () {
    if (!("hydrated" in d.dataset)) delete d.dataset.js;
  }, 12000);
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || sessionStorage.getItem("${BOOT_FLAG}")) {
      d.dataset.boot = "skip";
    } else if (location.pathname === "/" && !location.hash) {
      d.dataset.boot = "cortex";
      setTimeout(function () { d.dataset.boot = "skip"; }, 5200);
    }
  } catch (e) {}
})();`;

/** Place inside <head>. Requires `suppressHydrationWarning` on <html>. */
export default function BootScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
