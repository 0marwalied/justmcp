/** Newest repository push first. Same timestamp: slug. No publisher pin. */
export function compareSkillsNewest(a: { updated?: string; slug: string }, b: { updated?: string; slug: string }): number {
  const byDate = (b.updated || "").localeCompare(a.updated || "");
  if (byDate !== 0) return byDate;
  return a.slug.localeCompare(b.slug);
}
