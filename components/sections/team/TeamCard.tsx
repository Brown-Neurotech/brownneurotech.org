import Image from "next/image";
import { SURFACE } from "@/components/ui/Card";
import { LinkedInIcon } from "@/components/ui/icons";
import type { TeamMember } from "@/lib/content";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}

/** A member's photo (or initials until there is one), name, role, and LinkedIn when known. */
export default function TeamCard({ member }: { member: TeamMember }) {
  return (
    <li className={`${SURFACE} p-4`}>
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
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-medium text-ink normal-case">
            {member.name}
          </h2>
          <p className="mt-0.5 text-[15px] text-ink-soft">{member.role}</p>
        </div>
        {member.link && (
          <a
            href={member.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`${member.name} on LinkedIn`}
            className="-m-1 rounded-md p-1 text-ink-soft transition-colors duration-200 hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt motion-reduce:transition-none"
          >
            <LinkedInIcon size={18} />
          </a>
        )}
      </div>
    </li>
  );
}
