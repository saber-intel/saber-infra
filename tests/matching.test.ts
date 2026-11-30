import { describe, expect, it } from "vitest";
import {
  isConstraintMatch,
  matchesAllConstraints,
  rankJobsForCandidate,
  scoreSkillOverlap,
  splitRecommended,
} from "../src/utils/matching";

describe("isConstraintMatch", () => {
  it("treats missing job constraint as a match", () => {
    expect(isConstraintMatch("remote", undefined)).toBe(true);
  });

  it("matches equal scalars", () => {
    expect(isConstraintMatch("remote", "remote")).toBe(true);
    expect(isConstraintMatch("remote", "onsite")).toBe(false);
  });

  it("matches equal arrays by position", () => {
    expect(isConstraintMatch(["a", "b"], ["a", "b"])).toBe(true);
    expect(isConstraintMatch(["a", "b"], ["a"])).toBe(false);
    expect(isConstraintMatch(["a", "b"], ["b", "a"])).toBe(false);
  });
});

describe("matchesAllConstraints", () => {
  it("passes when every user key matches the job", () => {
    expect(
      matchesAllConstraints(
        { work: "remote", visa: false },
        { work: "remote", visa: false, other: "x" },
      ),
    ).toBe(true);
  });

  it("fails when any user key disagrees", () => {
    expect(
      matchesAllConstraints(
        { work: "remote" },
        { work: "onsite" },
      ),
    ).toBe(false);
  });
});

describe("scoreSkillOverlap", () => {
  it("counts case-insensitive overlaps", () => {
    expect(
      scoreSkillOverlap(["TypeScript", "react"], ["typescript", "Go", "React"]),
    ).toBe(2);
  });

  it("returns zero with no overlap", () => {
    expect(scoreSkillOverlap(["python"], ["rust", "go"])).toBe(0);
  });
});

describe("splitRecommended", () => {
  it("keeps only positive scores in recommended", () => {
    const jobs = [
      { job: "a", score: 3 },
      { job: "b", score: 0 },
      { job: "c", score: 1 },
    ];
    const { recommended, remaining } = splitRecommended(jobs);
    expect(recommended.map((r) => r.job)).toEqual(["a", "c"]);
    expect(remaining).toEqual(["b"]);
  });

  it("falls back to top N when all scores are zero", () => {
    const jobs = Array.from({ length: 20 }, (_, i) => ({
      job: `j${i}`,
      score: 0,
    }));
    const { recommended, remaining } = splitRecommended(jobs, 15);
    expect(recommended).toHaveLength(15);
    expect(remaining).toHaveLength(5);
  });
});

describe("rankJobsForCandidate", () => {
  const jobs = [
    {
      id: "1",
      skills_required: ["typescript", "node"],
      constraints_json: { work: "remote" },
    },
    {
      id: "2",
      skills_required: ["python"],
      constraints_json: { work: "onsite" },
    },
    {
      id: "3",
      skills_required: ["go"],
      constraints_json: { work: "remote" },
    },
  ];

  it("recommends constraint matches with skill overlap first", () => {
    const { recommended, remaining } = rankJobsForCandidate(
      jobs,
      ["TypeScript", "Node"],
      { work: "remote" },
    );
    expect(recommended.map((r) => r.job.id)).toEqual(["1"]);
    expect(recommended[0].score).toBe(2);
    expect(remaining.map((j) => j.id)).toEqual(["3", "2"]);
  });

  it("falls back when constraints match but skills do not", () => {
    const { recommended, remaining } = rankJobsForCandidate(
      [
        {
          id: "a",
          skills_required: ["cobol"],
          constraints_json: { work: "remote" },
        },
        {
          id: "b",
          skills_required: ["fortran"],
          constraints_json: { work: "remote" },
        },
      ],
      ["typescript"],
      { work: "remote" },
      15,
    );
    expect(recommended.map((r) => r.job.id)).toEqual(["a", "b"]);
    expect(remaining).toEqual([]);
  });
});
