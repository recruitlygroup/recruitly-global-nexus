// Country registry. To add a country: add countries/<code>.json and list it here (see README.md).
import at from "./at.json";
import it from "./it.json";
import lt from "./lt.json";
import sk from "./sk.json";
import si from "./si.json";
import shared from "./shared.json";
import type { CountryConfig, SharedConfig } from "../types";

export const COUNTRIES: CountryConfig[] = [it, at, lt, sk, si] as unknown as CountryConfig[];
export const SHARED = shared as unknown as SharedConfig;
export const DEFAULT_COUNTRY = "IT";

/** Accepts "AT", "at" or "austria". */
export function getCountry(key: string | null | undefined): CountryConfig | undefined {
  const k = (key ?? "").trim().toLowerCase();
  return COUNTRIES.find((c) => c.code.toLowerCase() === k || c.slug === k);
}
