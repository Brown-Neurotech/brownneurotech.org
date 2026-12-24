/**
 * Third-party photographs in public/images. Every entry carries the attribution
 * its licence requires; <Photo> prints it under the image. Keep this in step with
 * public/images/CREDITS.md. None of these show Brown Neurotech members or events,
 * so captions describe the subject and never imply otherwise.
 */
export type PhotoId = "campus";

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

export const PHOTOS: Record<PhotoId, Photo> = {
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
};
