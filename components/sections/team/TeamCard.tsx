import Image from "next/image";
import type { TeamMember } from "@/lib/content";

export default function TeamCard({ member }: { member: TeamMember }) {
  return (
    <li>
      <div className="relative aspect-[4/5] overflow-hidden bg-mist">
        {member.photo && (
          <Image
            src={member.photo}
            alt={`Portrait of ${member.name}`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="object-cover"
          />
        )}
      </div>
      <h2 className="mt-5 text-subheading text-cobalt">
        {member.link ? (
          <a
            href={member.link}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cobalt"
          >
            {member.name}
          </a>
        ) : (
          member.name
        )}
      </h2>
      <p className="mt-1 text-caption text-ink-soft">{member.role}</p>
    </li>
  );
}
