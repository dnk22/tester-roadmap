type EvidenceRegion = { id: string; excerpts: readonly string[] };

type EvidencePart = {
  text: string;
  excerpt?: { regionId: string; ordinal: number };
};

export function splitEvidenceText(
  text: string,
  regions: readonly EvidenceRegion[] = [],
): EvidencePart[] {
  const plain = [{ text }];
  const ranges: {
    start: number;
    end: number;
    regionId: string;
    ordinal: number;
  }[] = [];
  const ids = new Set<string>();

  for (const { id, excerpts } of regions) {
    if (ids.has(id) || !excerpts.length) return plain;
    ids.add(id);
    for (const [ordinal, excerpt] of excerpts.entries()) {
      if (!excerpt.trim()) return plain;
      const start = text.indexOf(excerpt);
      if (start === -1 || text.indexOf(excerpt, start + 1) !== -1) return plain;
      ranges.push({
        start,
        end: start + excerpt.length,
        regionId: id,
        ordinal,
      });
    }
  }

  if (!ranges.length) return plain;
  const parts: EvidencePart[] = [];
  let offset = 0;
  for (const { start, end, regionId, ordinal } of ranges.sort(
    (a, b) => a.start - b.start,
  )) {
    if (start < offset) return plain;
    if (start > offset) parts.push({ text: text.slice(offset, start) });
    parts.push({
      text: text.slice(start, end),
      excerpt: { regionId, ordinal },
    });
    offset = end;
  }
  if (offset < text.length) parts.push({ text: text.slice(offset) });
  return parts;
}
