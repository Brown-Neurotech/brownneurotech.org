import type { ComponentType } from "react";

export type Activity = {
  title: string;
  description: string;
  Illustration: ComponentType;
  background: string;
};

export default function ActivityCard({ activity }: { activity: Activity }) {
  const { title, description, Illustration, background } = activity;

  return (
    <article
      className="group flex h-full flex-col p-6 lg:p-7"
      style={{ backgroundColor: background }}
    >
      <div className="mb-8">
        <Illustration />
      </div>
      <h3 className="mb-3 text-[22px] font-medium tracking-tight text-[#151A21] lg:text-2xl">
        {title}
      </h3>
      <p className="text-[15px] leading-relaxed text-[#414C58] lg:text-base">
        {description}
      </p>
    </article>
  );
}
