import assert from "node:assert/strict";
import { crc32, inflateSync } from "node:zlib";
import { sha256 } from "../../../scripts/content/lesson-quality/scope.mjs";

const signature = Buffer.from("89504e470d0a1a0a", "hex");
const maxBytes = 64 * 1024 ** 2;

function paeth(left, up, corner) {
  const p = left + up - corner;
  const a = Math.abs(p - left);
  const b = Math.abs(p - up);
  const c = Math.abs(p - corner);
  return a <= b && a <= c ? left : b <= c ? up : corner;
}

// Bounded, fixture-only decoder for the actual 8-bit RGB/RGBA non-interlaced
// Chromium PNG witness. Reconstruct only rows needed for the invariant crop.
export function readQuizPngAnchor(png, { x, y, width, height }) {
  assert.ok(png.length <= maxBytes && png.subarray(0, 8).equals(signature));
  let image;
  let offset = 8;
  let ended = false;
  const data = [];
  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const end = offset + 8 + length;
    assert.ok(end + 4 <= png.length);
    const tag = png.toString("ascii", offset + 4, offset + 8);
    assert.equal(crc32(png.subarray(offset + 4, end)), png.readUInt32BE(end));
    const body = png.subarray(offset + 8, end);
    offset = end + 4;
    if (tag === "IHDR") {
      assert.ok(!image && length === 13);
      assert.equal(body[8], 8);
      assert.ok([2, 6].includes(body[9]));
      assert.equal(body.subarray(10).toString("hex"), "000000");
      image = {
        width: body.readUInt32BE(0),
        height: body.readUInt32BE(4),
        channels: body[9] === 2 ? 3 : 4,
      };
    } else if (tag === "IDAT") {
      assert.ok(image);
      data.push(body);
    } else if (tag === "IEND") {
      assert.equal(length, 0);
      ended = true;
      break;
    }
  }
  assert.ok(image && data.length && ended && offset === png.length);
  const stride = image.width * image.channels;
  const bytes = (stride + 1) * image.height;
  assert.ok(Number.isSafeInteger(bytes) && bytes > 0 && bytes <= maxBytes);
  assert.ok(
    [x, y, width, height].every(Number.isSafeInteger) &&
      x >= 0 &&
      y >= 0 &&
      width > 0 &&
      height > 0 &&
      x + width <= image.width &&
      y + height <= image.height,
  );
  const decoded = inflateSync(Buffer.concat(data), { maxOutputLength: bytes });
  assert.equal(decoded.length, bytes);
  let previous = Buffer.alloc(stride);
  let row = Buffer.alloc(stride);
  const cropped = Buffer.alloc(width * height * 4);
  const channels = image.channels;
  let target = 0;
  for (let index = 0; index < y + height; index++) {
    const start = index * (stride + 1);
    const filter = decoded[start];
    assert.ok(filter <= 4);
    for (let col = 0; col < stride; col++) {
      const left = col >= channels ? row[col - channels] : 0;
      const up = previous[col];
      const corner = col >= channels ? previous[col - channels] : 0;
      const prediction =
        filter === 0
          ? 0
          : filter === 1
            ? left
            : filter === 2
              ? up
              : filter === 3
                ? Math.floor((left + up) / 2)
                : paeth(left, up, corner);
      row[col] = (decoded[start + col + 1] + prediction) & 255;
    }
    if (index >= y) {
      for (
        let col = x * channels;
        col < (x + width) * channels;
        col += channels
      ) {
        cropped[target++] = row[col];
        cropped[target++] = row[col + 1];
        cropped[target++] = row[col + 2];
        cropped[target++] = channels === 4 ? row[col + 3] : 255;
      }
    }
    [previous, row] = [row, previous];
  }
  return { width: image.width, height: image.height, pixels: cropped };
}

export function verifyQuizTopPng(reference, full, anchor, viewport) {
  const expected = readQuizPngAnchor(reference, anchor);
  const actual = readQuizPngAnchor(full, anchor);
  assert.equal(expected.width, viewport.width);
  assert.equal(expected.height, viewport.height);
  assert.equal(actual.width, viewport.width);
  assert.ok(actual.height >= expected.height);
  const counts = new Map();
  for (let index = 0; index < expected.pixels.length; index += 4) {
    const pixel = expected.pixels.readUInt32BE(index);
    counts.set(pixel, (counts.get(pixel) ?? 0) + 1);
  }
  const area = anchor.width * anchor.height;
  assert.ok(
    counts.size >= 3 && Math.max(...counts.values()) < 0.99 * area,
    "The reference logo crop is empty or lacks identifying detail.",
  );
  assert.ok(
    expected.pixels.equals(actual.pixels),
    "The actual full-page PNG does not contain the invariant header logo at its verified top position.",
  );
  return {
    anchor,
    referenceDimensions: { width: expected.width, height: expected.height },
    capturedDimensions: { width: actual.width, height: actual.height },
    rgbaSha256: sha256(actual.pixels),
    referenceSha256: sha256(reference),
    distinctColors: counts.size,
    comparedPixels: area,
  };
}
