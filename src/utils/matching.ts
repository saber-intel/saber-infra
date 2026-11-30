/**
 * Pure matching / scoring helpers used by the candidate job feed.
 */

export type ConstraintMap = Record<string, unknown>;

export function isConstraintMatch(
  userValue: unknown,
  jobValue: unknown,
): boolean {
  if (jobValue === undefined) return true;
  if (userValue === jobValue) return true;
  if (Array.isArray(userValue) && Array.isArray(jobValue)) {
    if (userValue.length !== jobValue.length) return false;
    return userValue.every((v, i) => v === jobValue[i]);
  }
  return false;
}

export function matchesAllConstraints(
  userConstraints: ConstraintMap,
  jobConstraints: ConstraintMap,
): boolean {
  for (const key of Object.keys(userConstraints)) {
    if (!isConstraintMatch(userConstraints[key], jobConstraints[key])) {
      return false;
    }
  }
  return true;
}

export function scoreSkillOverlap(
  userSkills: Iterable<string>,
  requiredSkills: Iterable<string>,
): number {
  const userSkillNames = new Set(
    [...userSkills].map((s) => s.toLowerCase()),
  );
  let score = 0;
  for (const skill of requiredSkills) {
    if (userSkillNames.has(skill.toLowerCase())) score += 1;
  }
  return score;
}

export type ScoredJob<T> = { job: T; score: number };

/**
 * Split scored constraint-matching jobs into recommended vs remaining.
 * Recommended = positive skill overlap; if none, fall back to top `fallbackCount`.
 */
export function splitRecommended<T>(
  constraintMatches: ScoredJob<T>[],
  fallbackCount = 15,
): { recommended: ScoredJob<T>[]; remaining: T[] } {
  const sorted = [...constraintMatches].sort((a, b) => b.score - a.score);
  let splitIndex = sorted.filter((m) => m.score > 0).length;
  if (splitIndex === 0 && sorted.length > 0) {
    splitIndex = Math.min(sorted.length, fallbackCount);
  }
  return {
    recommended: sorted.slice(0, splitIndex),
    remaining: sorted.slice(splitIndex).map((m) => m.job),
  };
}

export type FeedJob = {
  skills_required: string[];
  constraints_json: ConstraintMap | null;
};

/**
 * Rank a job pool for a candidate: constraint filter + skill score + recommend split.
 */
export function rankJobsForCandidate<T extends FeedJob>(
  jobs: T[],
  userSkills: Iterable<string>,
  userConstraints: ConstraintMap,
  fallbackCount = 15,
): { recommended: ScoredJob<T>[]; remaining: T[] } {
  const constraintMatches: ScoredJob<T>[] = [];
  const nonMatches: T[] = [];

  for (const job of jobs) {
    const jobConstraints = (job.constraints_json as ConstraintMap) || {};
    const score = scoreSkillOverlap(userSkills, job.skills_required);
    if (matchesAllConstraints(userConstraints, jobConstraints)) {
      constraintMatches.push({ job, score });
    } else {
      nonMatches.push(job);
    }
  }

  const { recommended, remaining } = splitRecommended(
    constraintMatches,
    fallbackCount,
  );
  return {
    recommended,
    remaining: [...remaining, ...nonMatches],
  };
}
