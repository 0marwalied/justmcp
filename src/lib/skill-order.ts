/** Newest catalog `added` date first. Same day: slug. No publisher pin. */
export function compareSkillsNewest(a: { added?: string; slug: string }, b: { added?: string; slug: string }): number {
  const byDate = (b.added || "").localeCompare(a.added || "");
  if (byDate !== 0) return byDate;
  return a.slug.localeCompare(b.slug);
}
