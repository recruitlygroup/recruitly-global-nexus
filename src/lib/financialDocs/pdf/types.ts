import type { L } from "../types";

export type Block = { p: string; if?: string } | { list: string; if?: string };
export interface Signer { label: L; nameVar?: string }
export interface WardTemplate {
  id: string;
  title: L;
  /** Who signs: the ward office (letter) or the sponsor (declaration). Changes the heading and footer note only. */
  issuer: "ward" | "sponsor";
  photoBoxes: boolean;
  signers: Signer[];
  body: { en: Block[]; ne: Block[] };
}

/** Values for {{placeholders}}, per language. A missing or empty value prints as a dotted line to fill in by hand. */
export interface TemplateVars { scalars: Record<string, string>; lists: Record<string, string[]> }

export interface FontBytes { latin: Uint8Array; latinBold: Uint8Array; deva: Uint8Array; devaBold: Uint8Array }
