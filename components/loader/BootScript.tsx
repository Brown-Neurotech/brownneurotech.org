import { BOOT_FLAG } from "@/lib/boot-flag";

// Runs while the HTML is parsed, before first paint:
//  - `data-js` lets CSS hide scroll-reveal content only when scripts are running
//  - `data-boot="skip"` hides the loading screen for returning and reduced-motion visitors
const SCRIPT = `(function(){var d=document.documentElement;d.setAttribute("data-js","");try{if(sessionStorage.getItem("${BOOT_FLAG}")||matchMedia("(prefers-reduced-motion: reduce)").matches)d.setAttribute("data-boot","skip")}catch(e){}})()`;

/** Place inside <head>. Requires `suppressHydrationWarning` on <html>. */
export default function BootScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
