import assert from "node:assert/strict";
import test from "node:test";
import {
  getLessonNeighbors,
  getRelatedLinks,
  getSection,
} from "../src/config/navigation.ts";
import type { SiteContent } from "../src/utils/siteContent.ts";

const lesson = (
  phaseId: string,
  order: number,
  status: "published" | "demo" = "published",
): SiteContent["learn"][number] => ({
  href: `/learn/${phaseId}/lesson-${order}/`,
  source: "fixture.mdx",
  data: {
    lessonId: `${phaseId}-${order}`,
    phaseId,
    order,
    status,
    draft: false,
    title: `Lesson ${order}`,
    description: "Fixture",
    references: [],
  },
});

const first = lesson("phase-01", 2);
const second = lesson("phase-02", 1);
const demo = lesson("phase-01", 1, "demo");
const lab = (href: string): SiteContent["practice"][number] => ({
  href,
  phaseId: first.data.phaseId,
  data: {
    id: "01-02-P001",
    slug: "lab",
    status: "published",
    phaseId: first.data.phaseId,
    lessonIds: [first.data.lessonId],
    type: "simulator",
    title: "Lab",
    description: "Fixture",
    componentKey: "fixture",
    requirement: "Fixture",
    task: "Fixture",
  },
});
const content = {
  learn: [first, second],
  review: [],
  practice: [lab("/practice/phase-01/lab/")],
  phasePages: {
    learn: {},
    review: {},
    practice: { "phase-01": "/practice/phase-01/" },
  },
};

test("section routing uses boundary segments and rejects similarly prefixed routes", () => {
  assert.equal(getSection("/practice/phase-01/lab/")?.id, "practice");
  assert.equal(getSection("/practices/"), undefined);
  assert.equal(getSection("/"), undefined);
});

test("related links prefer a unique lesson match and use an existing phase for multiple labs", () => {
  assert.deepEqual(
    getRelatedLinks([first.data.lessonId], content, first.data.phaseId),
    {
      learn: first.href,
      practice: "/practice/phase-01/lab/",
    },
  );
  const multiple = {
    ...content,
    practice: [...content.practice, lab("/practice/phase-01/other/")],
  };
  assert.equal(
    getRelatedLinks([first.data.lessonId], multiple, first.data.phaseId)
      .practice,
    "/practice/phase-01/",
  );
  assert.deepEqual(getRelatedLinks(["unknown"], content, "phase-07"), {});
});

test("lesson navigation orders by phase and lesson order, and excludes technical demos", () => {
  assert.equal(
    getLessonNeighbors(first.href, [demo, second, first]).next?.href,
    second.href,
  );
  assert.equal(
    getLessonNeighbors(second.href, [demo, second, first]).previous?.href,
    first.href,
  );
  assert.deepEqual(getLessonNeighbors(demo.href, [demo, second, first]), {});
});
