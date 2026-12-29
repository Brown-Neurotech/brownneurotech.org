import Image from "next/image";
import type { TeamMember } from "@/lib/team";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

export default function TeamCard({ member }: { member: TeamMember }) {
  return (
    <li>
      <article className="group">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-mist">
          {member.photo ? (
            <Image
              src={member.photo}
              alt={`Portrait of ${member.name}`}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
            />
          ) : (
            <span
              aria-hidden
              className="text-3xl font-medium tracking-[-0.02em] text-cobalt/70 normal-case"
            >
              {initials(member.name)}
            </span>
          )}
        </div>
        <h2 className="mt-4 text-subheading text-ink normal-case">
          {member.name}
        </h2>
        <p className="mt-0.5 text-[15px] text-ink-soft">{member.position}</p>
      </article>
    </li>
  );
}
