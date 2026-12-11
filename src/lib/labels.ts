import type { Holster, Platform, TimeMode } from "@/generated/prisma/enums";

export const PLATFORM_LABELS: Record<Platform, string> = {
  PISTOL: "Pistolet",
  RIFLE: "Karabinek",
  RIFLE_PISTOL: "Karabinek + Pistolet",
};

export const HOLSTER_LABELS: Record<Holster, string> = {
  OWB: "OWB / Pas",
  OWB_DROP: "OWB bojowa niska",
  IWB_APPENDIX: "IWB appendix",
  IWB_HIP: "IWB biodro",
  HIGH_READY: "High ready",
  LOW_READY: "Low ready",
  CONTACT_READY: "Contact ready",
  COMPRESSED_READY: "Compressed ready",
  SUL: "SUL",
  TEMPLE_INDEX: "Temple index",
};

/** Kabury — wybierane przyciskami */
export const HOLSTER_TYPES: Holster[] = ["OWB", "OWB_DROP", "IWB_APPENDIX", "IWB_HIP"];
/** Pozycje gotowości — wybierane z listy rozwijanej */
export const READY_POSITIONS: Holster[] = [
  "HIGH_READY",
  "LOW_READY",
  "CONTACT_READY",
  "COMPRESSED_READY",
  "SUL",
  "TEMPLE_INDEX",
];

export const isReadyPosition = (h: Holster) => READY_POSITIONS.includes(h);

/** Domyślny start: karabinek z pozycji gotowości, pistolet z kabury. */
export const defaultStart = (platform: string): Holster => (platform === "RIFLE" ? "LOW_READY" : "OWB");

export const TIME_MODE_LABELS: Record<TimeMode, string> = {
  TOTAL: "Czas całego przebiegu",
  AVG_PER_REP: "Średni czas powtórzenia",
};

export const PLATFORMS = Object.keys(PLATFORM_LABELS) as Platform[];
export const HOLSTERS = [...HOLSTER_TYPES, ...READY_POSITIONS];
export const TIME_MODES = Object.keys(TIME_MODE_LABELS) as TimeMode[];

export function parsePlatforms(csv: string): Platform[] {
  return csv.split(",").filter((p): p is Platform => p in PLATFORM_LABELS);
}
