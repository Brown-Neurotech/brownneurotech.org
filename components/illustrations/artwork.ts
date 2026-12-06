import type { ComponentType } from "react";
import type { ProgramId } from "@/lib/content";
import PaperReadingIllustration from "./PaperReadingIllustration";
import ProjectsIllustration from "./ProjectsIllustration";
import SpeakerSeriesIllustration from "./SpeakerSeriesIllustration";
import WorkshopsIllustration from "./WorkshopsIllustration";

/**
 * Illustration for each program, with the tile colour it must sit on: the fills
 * drawn inside each illustration are matched to that background.
 */
export const ARTWORK: Record<ProgramId, { Illustration: ComponentType; background: string }> = {
  projects: { Illustration: ProjectsIllustration, background: "#DCE7F5" },
  workshops: { Illustration: WorkshopsIllustration, background: "#D7E9DF" },
  reading: { Illustration: PaperReadingIllustration, background: "#EAE7DA" },
  speakers: { Illustration: SpeakerSeriesIllustration, background: "#E3E2EC" },
};
