// A .ico file whose images are PNGs (every browser and Windows since Vista read them): a 6-byte
// header, a 16-byte entry per image, then the PNGs back to back. Pure: bytes in, bytes out.

export interface IcoImage {
  /** Width and height in pixels, 1 to 256. */
  readonly size: number;
  readonly png: Uint8Array;
}

const HEADER = 6;
const ENTRY = 16;

export function packIco(images: readonly IcoImage[]): Uint8Array {
  if (images.length === 0) throw new Error("an icon needs at least one image");
  const total = HEADER + ENTRY * images.length + images.reduce((n, i) => n + i.png.byteLength, 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // 1 = icon
  view.setUint16(4, images.length, true);
  let offset = HEADER + ENTRY * images.length;
  images.forEach(({ size, png }, index) => {
    if (!Number.isInteger(size) || size < 1 || size > 256) throw new Error(`no ${size} px icon`);
    const at = HEADER + ENTRY * index;
    view.setUint8(at, size % 256); // 0 means 256
    view.setUint8(at + 1, size % 256);
    view.setUint8(at + 2, 0); // no palette
    view.setUint8(at + 3, 0); // reserved
    view.setUint16(at + 4, 1, true); // colour planes
    view.setUint16(at + 6, 32, true); // bits per pixel
    view.setUint32(at + 8, png.byteLength, true);
    view.setUint32(at + 12, offset, true);
    out.set(png, offset);
    offset += png.byteLength;
  });
  return out;
}
