// Towns with their own page (/areas/<slug>/), so people searching
// "house cleaning in <town>" can find ÉLEVÉ. Only facts we are sure of go here.
// `note` is for your own words about a town (e.g. "We clean in Kimberton and
// Valley Forge too"): leave it empty rather than guess.
import { site } from "./site";

export type Area = { name: string; slug: string; zips: string[]; note: string };

const raw: Omit<Area, "slug">[] = [
  { name: "Phoenixville", zips: ["19460"], note: "" },
  { name: "Collegeville", zips: ["19426"], note: "" },
  { name: "Royersford", zips: ["19468"], note: "" },
  { name: "Spring City", zips: ["19475"], note: "" },
  { name: "Oaks", zips: ["19456"], note: "" },
  { name: "Audubon", zips: ["19403"], note: "" },
  { name: "Malvern", zips: ["19355"], note: "" },
  { name: "Paoli", zips: ["19301"], note: "" },
  { name: "Wayne", zips: ["19087"], note: "" },
  { name: "King of Prussia", zips: ["19406"], note: "" },
  { name: "Chester Springs", zips: ["19425"], note: "" },
  { name: "Downingtown", zips: ["19335"], note: "" },
  { name: "Exton", zips: ["19341"], note: "" },
  { name: "West Chester", zips: ["19380", "19382"], note: "" },
];

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const areas: Area[] = raw.filter((a) => site.serviceAreas.includes(a.name)).map((a) => ({ ...a, slug: slugify(a.name) }));
export const areaBySlug = (slug: string) => areas.find((a) => a.slug === slug);

/** Other towns to link to from a town page. */
export function others(a: Area): Area[] {
  return areas.filter((x) => x !== a);
}
