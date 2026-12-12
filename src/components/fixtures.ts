/** Sample data used only by Storybook stories. */
import type { Area, Pharmacy } from "@/domain/pharmacy";
import { parseWeeklyHours } from "@/domain/opening-hours";

export const sampleHoursText = "Mo-Fr 08:30-13:00,14:00-18:00; Sa 08:30-13:00; Su off";
export const sampleWeeklyHours = parseWeeklyHours(sampleHoursText)!;

export const samplePharmacy: Pharmacy = {
  id: "1",
  odsCode: "FEX27",
  slug: "boots-fex27",
  name: "Boots",
  addressLine1: "Unit 5, Piccadilly Station",
  addressLine2: "",
  town: "Manchester",
  county: "Greater Manchester",
  postcode: "M1 2BN",
  phone: "01612 282059",
  areaSlug: "manchester",
  latitude: 53.477063,
  longitude: -2.229972,
  openingHours: sampleHoursText,
};

export const pharmacyWithoutExtras: Pharmacy = {
  ...samplePharmacy,
  id: "2",
  odsCode: "FA026",
  slug: "grendon-pharmacy-fa026",
  name: "Grendon Pharmacy",
  addressLine1: "150 Boot Hill",
  addressLine2: "Grendon",
  town: "Atherstone",
  county: "Warwickshire",
  postcode: "CV9 2EW",
  phone: null,
  latitude: null,
  longitude: null,
  openingHours: null,
};

export const sampleAreas: Area[] = [
  { slug: "london", name: "London", pharmacyCount: 1071 },
  { slug: "birmingham", name: "Birmingham", pharmacyCount: 269 },
  { slug: "manchester", name: "Manchester", pharmacyCount: 229 },
  { slug: "liverpool", name: "Liverpool", pharmacyCount: 160 },
  { slug: "nottingham", name: "Nottingham", pharmacyCount: 152 },
  { slug: "leeds", name: "Leeds", pharmacyCount: 138 },
];
