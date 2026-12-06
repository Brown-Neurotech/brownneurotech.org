import Image from "next/image";
import FigureLabel from "@/components/ui/FigureLabel";
import type { TeamMember } from "@/lib/content";

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

/** Portrait tile: the member's photo if one is set, their initials otherwise. */
function Portrait({ member }: { member: TeamMember }) {
  if (member.photo) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden border border-rule bg-mist">
        <Image
          src={member.photo}
          alt={`Portrait of ${member.name}`}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className="flex aspect-[4/5] items-end border border-rule bg-mist p-5 font-display text-6xl tracking-[-0.06em] text-cobalt md:text-7xl"
    >
      {initials(member.name)}
    </div>
  );
}

export default function TeamCard({ member }: { member: TeamMember }) {
  return (
    <li className="flex flex-col">
      <Portrait member={member} />
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <FigureLabel className="text-cobalt">{member.role}</FigureLabel>
        {member.founder && <FigureLabel className="text-ink-faint">Founder</FigureLabel>}
      </div>
      <h3 className="mt-2 font-display text-2xl tracking-[-0.04em] text-ink md:text-[28px]">
        {member.name}
      </h3>
      <FigureLabel className="mt-1 text-ink-faint">Class of {member.classYear}</FigureLabel>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{member.focus}</p>
    </li>
  );
}
