/** New Zealand numbers: +64 / 0064 / 0, then an area or mobile code (2-9) and 6-9 more digits. Spaces, dashes and brackets are ignored. */
export const isNzPhone = (v: string) => /^(?:\+?64|0064|0)[2-9]\d{6,9}$/.test(v.replace(/[\s\-()]/g, ""));
