import { describe, expect, it } from "vitest";
import { packIco } from "./ico.ts";

const png = (...bytes: number[]) => new Uint8Array(bytes);

describe("packIco", () => {
  it("writes the header, one entry per image and the images in order", () => {
    const ico = packIco([
      { size: 16, png: png(1, 2, 3) },
      { size: 256, png: png(4, 5) },
    ]);
    const view = new DataView(ico.buffer);
    expect([view.getUint16(0, true), view.getUint16(2, true), view.getUint16(4, true)]).toEqual([0, 1, 2]);
    // First entry: 16 px, 3 bytes, right after the two entries.
    expect([ico[6], ico[7], view.getUint32(14, true), view.getUint32(18, true)]).toEqual([16, 16, 3, 38]);
    // Second entry: 256 px is written as 0.
    expect([ico[22], ico[23], view.getUint32(30, true), view.getUint32(34, true)]).toEqual([0, 0, 2, 41]);
    expect([...ico.slice(38)]).toEqual([1, 2, 3, 4, 5]);
  });

  it("refuses an empty icon and impossible sizes", () => {
    expect(() => packIco([])).toThrow();
    expect(() => packIco([{ size: 300, png: png(1) }])).toThrow();
    expect(() => packIco([{ size: 0, png: png(1) }])).toThrow();
  });
});
