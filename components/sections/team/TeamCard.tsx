import Image from "next/image";
import { SURFACE } from "@/components/ui/Card";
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
      <article
        className={`${SURFACE} h-full p-4 transition duration-200 ease-out hover:-translate-y-1 hover:border-cobalt/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
      >
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-md bg-mist">
          {member.photo ? (
            <Image
              src={member.photo}
              alt={`Portrait of ${member.name}`}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover"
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
        <h2 className="mt-4 text-xl font-medium text-ink normal-case">
          {member.name}
        </h2>
        <p className="mt-0.5 text-[15px] text-ink-soft">{member.position}</p>
      </article>
    </li>
  );
}
