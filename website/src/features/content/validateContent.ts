import {
  contentMetadataSchema,
  type ContentMetadata,
  type DomainMetadata,
  type LessonMetadata,
  type ModuleMetadata,
} from "./contentSchemas.ts";

export type ContentSource = { source: string; data: unknown };
export type ContentEntry<T extends ContentMetadata = ContentMetadata> = T & {
  source: string;
};

type ContentIndex = {
  domain: Map<string, ContentEntry<DomainMetadata>>;
  module: Map<string, ContentEntry<ModuleMetadata>>;
  lesson: Map<string, ContentEntry<LessonMetadata>>;
};

function emptyIndex(): ContentIndex {
  return { domain: new Map(), module: new Map(), lesson: new Map() };
}

function describe(entry: ContentEntry) {
  return entry.source + " · " + entry.kind + " " + entry.id;
}

function storeEntry(index: ContentIndex, entry: ContentEntry) {
  switch (entry.kind) {
    case "domain":
      index.domain.set(entry.id, entry);
      break;
    case "module":
      index.module.set(entry.id, entry);
      break;
    case "lesson":
      index.lesson.set(entry.id, entry);
      break;
  }
}

function entries(index: ContentIndex): ContentEntry[] {
  return [
    ...index.domain.values(),
    ...index.module.values(),
    ...index.lesson.values(),
  ];
}

export class ContentValidationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super("Invalid curriculum:\n- " + issues.join("\n- "));
    this.name = "ContentValidationError";
    this.issues = issues;
  }
}

function listKey(values: readonly string[] = []) {
  return [...values].sort().join(",");
}

function identityFields(entry: ContentEntry) {
  const shared = { slug: entry.slug, order: entry.order, status: entry.status };
  switch (entry.kind) {
    case "domain":
      return { ...shared, group: entry.group };
    case "module":
      return {
        ...shared,
        domainId: entry.domainId,
        difficulty: entry.difficulty,
        careerStages: listKey(entry.careerStages),
      };
    case "lesson":
      return {
        ...shared,
        moduleId: entry.moduleId,
        version: entry.version,
        difficulty: entry.difficulty,
        careerStages: listKey(entry.careerStages),
        estimatedMinutes: entry.estimatedMinutes,
        prerequisites: listKey(entry.prerequisites),
      };
  }
}

function checkLocales(
  canonical: ContentIndex,
  english: ContentIndex,
  issues: string[],
) {
  for (const entry of entries(english)) {
    const original = canonical[entry.kind].get(entry.id);
    if (!original) {
      issues.push(describe(entry) + " · id: missing canonical VI entry.");
      continue;
    }
    const expected: Record<string, unknown> = identityFields(original);
    for (const [field, value] of Object.entries(identityFields(entry)))
      if (value !== expected[field])
        issues.push(
          describe(entry) +
            " · " +
            field +
            ": differs from canonical VI entry (" +
            original.source +
            ").",
        );
  }
}

function checkHierarchy(canonical: ContentIndex, issues: string[]) {
  const slugs = new Map<string, ContentEntry>();
  const orders = new Map<string, ContentEntry>();

  function unique(
    index: Map<string, ContentEntry>,
    key: string,
    field: string,
    entry: ContentEntry,
  ) {
    const first = index.get(key);
    if (first)
      issues.push(
        describe(entry) +
          " · " +
          field +
          ": duplicate among siblings (" +
          describe(first) +
          ").",
      );
    else index.set(key, entry);
  }

  for (const entry of entries(canonical)) {
    let siblingScope: string = entry.kind;
    if (entry.kind !== "domain") {
      const module = entry.kind === "module";
      const parentId = module ? entry.domainId : entry.moduleId;
      const parent = (module ? canonical.domain : canonical.module).get(
        parentId,
      );
      const field = module ? "domainId" : "moduleId";
      if (!parent)
        issues.push(
          describe(entry) +
            " · " +
            field +
            ": unknown parent " +
            parentId +
            ".",
        );
      else if (entry.status === "published" && parent.status !== "published")
        issues.push(
          describe(entry) +
            " · " +
            field +
            ": published content has an unpublished parent (" +
            describe(parent) +
            ").",
        );
      siblingScope += ":" + parentId;
    }
    unique(slugs, siblingScope + ":" + entry.slug, "slug", entry);
    unique(orders, siblingScope + ":" + entry.order, "order", entry);
  }
}

function checkPrerequisites(lessons: ContentIndex["lesson"], issues: string[]) {
  const visited = new Set<string>();
  const active = new Set<string>();
  const path: string[] = [];

  function visit(lesson: ContentEntry<LessonMetadata>) {
    active.add(lesson.id);
    path.push(lesson.id);
    for (const [i, id] of lesson.prerequisites.entries()) {
      const target = lessons.get(id);
      const field = describe(lesson) + " · prerequisites." + i + ": ";
      if (!target) issues.push(field + "unknown lesson " + id + ".");
      else if (active.has(id))
        issues.push(
          field +
            "cycle " +
            [...path.slice(path.indexOf(id)), id].join(" -> ") +
            ".",
        );
      else if (!visited.has(id)) visit(target);
    }
    path.pop();
    active.delete(lesson.id);
    visited.add(lesson.id);
  }

  for (const lesson of lessons.values())
    if (!visited.has(lesson.id)) visit(lesson);
}

export function validateContent(sources: readonly ContentSource[]) {
  const canonical = emptyIndex();
  const english = emptyIndex();
  const issues: string[] = [];

  for (const { source, data } of sources) {
    const result = contentMetadataSchema.safeParse(data);
    if (!result.success) {
      const id =
        typeof data === "object" &&
        data !== null &&
        "id" in data &&
        typeof data.id === "string"
          ? " · " + data.id
          : "";
      for (const issue of result.error.issues)
        issues.push(
          source +
            id +
            " · " +
            (issue.path.join(".") || "metadata") +
            ": " +
            issue.message,
        );
      continue;
    }
    const entry = { ...result.data, source };
    const index = entry.locale === "vi" ? canonical : english;
    const first = index[entry.kind].get(entry.id);
    if (first)
      issues.push(
        describe(entry) +
          " · id: duplicate " +
          entry.locale +
          " entry (first: " +
          first.source +
          ").",
      );
    else storeEntry(index, entry);
  }

  checkLocales(canonical, english, issues);
  checkHierarchy(canonical, issues);
  checkPrerequisites(canonical.lesson, issues);
  if (issues.length) throw new ContentValidationError(issues);

  return { canonical, english };
}
