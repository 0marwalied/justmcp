/** Which listings an online validation pass should contact. */
export function listingsTouchedByPullRequest(listings, changedFiles) {
  const ids = new Set();
  for (const file of changedFiles || []) {
    const match = String(file).match(/^servers\/([^/]+)\/([^/]+)\.json$/);
    if (match) ids.add(`${match[1]}/${match[2].replace(/\.json$/, "")}`);
  }
  return listings.filter((item) => item.data && ids.has(`${item.owner}/${item.slug}`));
}
