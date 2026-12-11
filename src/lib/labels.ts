import type { Holster, Platform, TimeMode } from "@/generated/prisma/enums";

export const PLATFORM_LABELS: Record<Platform, string> = {
  PISTOL: "Pistolet",
  RIFLE: "Karabinek",
  RIFLE_PISTOL: "Karabinek + Pistolet",
};

export const HOLSTER_LABELS: Record<Holster, string> = {
  OWB: "OWB / Pas",
  IWB: "IWB / Ukryta",
  READY: "Pozycja gotowości",
};

export const TIME_MODE_LABELS: Record<TimeMode, string> = {
  TOTAL: "Czas całego przebiegu",
  AVG_PER_REP: "Średni czas powtórzenia",
};

export const PLATFORMS = Object.keys(PLATFORM_LABELS) as Platform[];
export const HOLSTERS = Object.keys(HOLSTER_LABELS) as Holster[];
export const TIME_MODES = Object.keys(TIME_MODE_LABELS) as TimeMode[];

export function parsePlatforms(csv: string): Platform[] {
  return csv.split(",").filter((p): p is Platform => p in PLATFORM_LABELS);
}
