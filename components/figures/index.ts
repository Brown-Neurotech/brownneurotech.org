import type { ComponentType } from "react";
import type { SignalStepId } from "@/lib/content";
import ActFigure from "./ActFigure";
import DecodeFigure from "./DecodeFigure";
import ProcessFigure from "./ProcessFigure";
import RecordFigure from "./RecordFigure";

export const SIGNAL_FIGURES: Record<SignalStepId, ComponentType> = {
  record: RecordFigure,
  process: ProcessFigure,
  decode: DecodeFigure,
  act: ActFigure,
};
