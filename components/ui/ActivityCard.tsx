import Link from "next/link";
import { ARTWORK } from "@/components/illustrations/artwork";
import type { Program } from "@/lib/content";
import ArrowIcon from "./ArrowIcon";
import FigureLabel from "./FigureLabel";

type ActivityCardProps = {
  program: Program;
  index: number;
};

/** Program teaser: the whole card links to its section on the programs page. */
export default function ActivityCard({ program, index }: ActivityCardProps) {
  const { Illustration, background } = ARTWORK[program.id];

  return (
    <Link
      href={`/programs#${program.id}`}
      className="group flex h-full flex-col p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt lg:p-7"
      style={{ backgroundColor: background }}
    >
      <FigureLabel className="text-ink-soft">
        {String(index + 1).padStart(2, "0")}
      </FigureLabel>
      <div className="mt-4 mb-8">
        <Illustration />
      </div>
      <h3 className="mb-3 font-display text-[28px] leading-tight tracking-[-0.04em] text-ink lg:text-[32px]">
        {program.title}
      </h3>
      <p className="text-[15px] leading-relaxed text-ink-soft lg:text-base">
        {program.summary}
      </p>
      <span className="mt-auto flex items-center gap-2 pt-8 text-sm font-medium text-ink">
        Details
        <ArrowIcon className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none" />
      </span>
    </Link>
  );
}
