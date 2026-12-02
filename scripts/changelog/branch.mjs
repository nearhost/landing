// Which branch a run's notes go on. Releases already in an open notes pull request are
// redrafted on that pull request's branch, so its other notes and Ed's edits stay; a new
// release gets notes/<version>, and several new ones share notes/backfill.

/**
 * @param {string[]} versions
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
    branch: versions.length === 1 ? `notes/${versions[0]}` : 'notes/backfill',
    existing: false,
  };
}
