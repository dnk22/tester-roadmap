export const LEVELS = [
  { id: "level-01", title: "Newbie", order: 1 },
  { id: "level-02", title: "Foundation", order: 2 },
  { id: "level-03", title: "Fresher", order: 3 },
  { id: "level-04", title: "Junior", order: 4 },
  { id: "level-05", title: "Middle", order: 5 },
] as const;

const PLANNED_PHASES = [
  ["phase-01", "level-01", 1, "IT & Software Fundamentals"],
  ["phase-02", "level-01", 2, "Software Development Lifecycle"],
  ["phase-03", "level-02", 3, "Software Testing Fundamentals"],
  ["phase-04", "level-02", 4, "Test Analysis & Design"],
  ["phase-05", "level-03", 5, "Requirements & Test Documentation"],
  ["phase-06", "level-03", 6, "Test Execution & Defect Management"],
  ["phase-07", "level-03", 7, "Web & Mobile Testing"],
  ["phase-08", "level-04", 8, "API Testing"],
  ["phase-09", "level-04", 9, "Database & SQL Testing"],
  ["phase-10", "level-04", 10, "Advanced Functional Testing"],
  ["phase-11", "level-05", 11, "Test Strategy & Risk Management"],
  ["phase-12", "level-05", 12, "Quality Engineering & Professional Skills"],
] as const;

export const PHASES = PLANNED_PHASES.map(([id, levelId, order, title]) => ({
  id,
  levelId,
  order,
  title,
  status: "planned" as const,
}));
