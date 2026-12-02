// Which branch a run's notes go on. Releases already in an open notes pull request are
// redrafted on that pull request's branch, so its other notes and Ed's edits stay; a new
// release gets notes/<version>, and several new ones get notes/<first>-<last>. Naming a set by
// its range keeps a later run from landing on, and force-pushing over, an open backfill's branch.

/**
 * @param {string[]} versions oldest first
 * @param {Map<string, string>} openPrs each version in an open notes pull request, and its branch
 * @returns {{ branch: string, existing: boolean }}
 */
export function chooseBranch(versions, openPrs) {
  const open = new Set(versions.flatMap((version) => openPrs.get(version) ?? []));
  if (open.size > 1) {
    throw new Error(
      `${versions.join(', ')} sit in two open pull requests: redraft them separately`,
    );
  }
  const [branch] = open;
  if (branch) return { branch, existing: true };
  return {
    branch:
      versions.length === 1 ? `notes/${versions[0]}` : `notes/${versions[0]}-${versions.at(-1)}`,
    existing: false,
  };
}
