import IllustrationFrame from "./IllustrationFrame";

const SHEET = "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

export default function PaperReadingIllustration() {
  return (
    <IllustrationFrame id="paper-reading" ink="#817956">
      <g transform="translate(15 5)">
        <path
          d="M109 25L191 36L180 140L98 129Z"
          fill="#DCD7C5"
          className={`${SHEET} origin-center [transform-box:fill-box] motion-safe:group-hover:translate-x-[6px] motion-safe:group-hover:rotate-[3deg]`}
        />
        <g className={`${SHEET} motion-safe:group-hover:-translate-x-[4px] motion-safe:group-hover:-translate-y-[2px]`}>
          <path d="M78 15H164V130H78Z" fill="#F5F3EA" />
          <path d="M90 28H151M90 35H137M90 47H152M90 54H152M90 61H140" />
          <rect x="90" y="72" width="62" height="33" />
          <path d="M96 98L105 86L115 92L125 79L134 88L146 76" />
          <path d="M90 114H152M90 120H135" opacity=".6" />
        </g>
      </g>
    </IllustrationFrame>
  );
}
