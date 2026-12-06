/**
 * Third-party photographs in public/images. Every entry carries the attribution
 * its licence requires; <Photo> prints it under the image. Keep this in step with
 * public/images/CREDITS.md. None of these show Brown Neurotech members or events,
 * so captions describe the subject and never imply otherwise.
 */
export type PhotoId = "board" | "headset" | "experiment" | "cap" | "campus" | "neurons";

export type Photo = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

const BY_SA_4 = {
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
};

export const PHOTOS: Record<PhotoId, Photo> = {
  board: {
    src: "/images/openbci-board.jpg",
    width: 1920,
    height: 1600,
    alt: "An octagonal white circuit board printed with the OpenBCI logo, with a row of gold header pins along one edge.",
    caption: "An OpenBCI board: eight channels of biosignal amplifier on open hardware.",
    author: "Omphalosskeptic",
    ...BY_SA_4,
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Openbci-brain-computer-interface-by-omphalosskeptic.png",
  },
  headset: {
    src: "/images/ultracortex-headset.jpg",
    width: 1920,
    height: 1440,
    alt: "The back of a person's head wearing a 3D-printed open-frame EEG headset wired to a small circuit board, at a workbench with a robotic hand.",
    caption: "A 3D-printed EEG headset holds dry electrodes against the scalp.",
    author: "Conor Russomanno",
    ...BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:UCM3.jpg",
  },
  experiment: {
    src: "/images/bci-experiment.jpg",
    width: 1920,
    height: 1358,
    alt: "A person in an EEG cap sits in a dark room facing a screen showing a grid, while a second monitor displays rows of live EEG traces.",
    caption: "A BCI experiment: EEG is read and interpreted live to steer a cursor.",
    author: "Laurens R. Krol",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Brain-computer_interface_experiment.jpg",
  },
  cap: {
    src: "/images/eeg-cap.jpg",
    width: 1920,
    height: 1280,
    alt: "Close view of a fabric EEG cap covered in ring electrodes and grey leads, worn by a person seen in profile.",
    caption: "An EEG cap keeps dozens of electrodes in fixed positions on the scalp.",
    author: "Chris Hope",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:EEG_Recording_Cap.jpg",
  },
  campus: {
    src: "/images/brown-erc.jpg",
    width: 1920,
    height: 935,
    alt: "A modern glass and metal university building on a street corner under a pale winter sky, with bare trees and a steel sculpture on the lawn.",
    caption: "The Engineering Research Center at Brown, in Providence.",
    author: "Kenneth C. Zirkel",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Engineering_Research_Center_at_Brown_University.jpg",
  },
  neurons: {
    src: "/images/gfp-neurons.jpg",
    width: 1920,
    height: 1651,
    alt: "Fluorescence micrograph of dozens of bright green neurons on a black background, joined by a web of fine branching fibres.",
    caption: "Cortical neurons in culture, lit with a fluorescent protein.",
    author: "Manuel Schottdorf",
    ...BY_SA_4,
    sourceUrl: "https://commons.wikimedia.org/wiki/File:GFP_Neurons.png",
  },
};
