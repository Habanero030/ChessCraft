// Small binary/text helpers shared by the classic CBH readers.
// The classic format mixes big-endian header records with little-endian
// entity headers and annotation lengths.

export function be16(bytes, at) {
  return (bytes[at] << 8) | bytes[at + 1];
}

export function be24(bytes, at) {
  return (bytes[at] * 0x10000) | (bytes[at + 1] << 8) | bytes[at + 2];
}

export function be32(bytes, at) {
  return (((bytes[at] * 0x100 + bytes[at + 1]) * 0x100 + bytes[at + 2]) * 0x100) + bytes[at + 3];
}

export function le16(bytes, at) {
  return bytes[at] | (bytes[at + 1] << 8);
}

export function le32(bytes, at) {
  return (((bytes[at + 3] * 0x100 + bytes[at + 2]) * 0x100 + bytes[at + 1]) * 0x100) + bytes[at];
}

export function signedLe32(bytes, at) {
  const value = le32(bytes, at);
  return value > 0x7fffffff ? value - 0x100000000 : value;
}

// Signed 24-bit values are used for annotation positions.
export function signedBe24(bytes, at) {
  const value = be24(bytes, at);
  return value & 0x800000 ? value - 0x1000000 : value;
}

export function signedBe64(bytes, at) {
  let value = 0n;
  for (let i = 0; i < 8; i += 1) value = (value << 8n) | BigInt(bytes[at + i]);
  return value & (1n << 63n) ? value - (1n << 64n) : value;
}

const CP1252_HIGH = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';

function cp1252(bytes) {
  let out = '';
  for (const byte of bytes) {
    out += byte >= 0x80 && byte <= 0x9f ? CP1252_HIGH[byte - 0x80] : String.fromCharCode(byte);
  }
  return out;
}

let strictUtf8 = null;
function utf8(bytes) {
  if (!strictUtf8 && typeof TextDecoder !== 'undefined') {
    strictUtf8 = new TextDecoder('utf-8', { fatal: true });
  }
  if (!strictUtf8) return null;
  try {
    return strictUtf8.decode(bytes);
  } catch {
    return null;
  }
}

// CBH entity strings are NUL-terminated. ChessBase writes UTF-8 in newer
// databases and CP1252 in older ones; try UTF-8 first, then fall back.
export function decodeText(field, start = 0, end = field.length) {
  let stop = end;
  for (let i = start; i < end; i += 1) {
    if (field[i] === 0) {
      stop = i;
      break;
    }
  }
  const bytes = field.subarray(start, stop);
  if (!bytes.length) return '';
  return utf8(bytes) ?? cp1252(bytes);
}
