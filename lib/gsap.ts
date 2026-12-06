"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Single registration point: import GSAP from here, never from "gsap" directly.
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const EASE_OUT = "power3.out";
export const EASE_IN_OUT = "power3.inOut";
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
