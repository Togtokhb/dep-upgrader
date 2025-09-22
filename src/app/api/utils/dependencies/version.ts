export function getVersionChangeType(currentVersion: string, latestVersion: string): VersionChangeType {
  const cleanCurrent = currentVersion.replace(/^[^\d]*/, '');
  const cleanLatest = latestVersion.replace(/^[^\d]*/, '');

  const [currentMajor, currentMinor, currentPatch] = cleanCurrent.split('.').map(Number);
  const [latestMajor, latestMinor, latestPatch] = cleanLatest.split('.').map(Number);

  if (latestMajor > currentMajor) return 'major';
  if (latestMinor > currentMinor) return 'minor';
  if (latestPatch > currentPatch) return 'patch';

  // Fallback for edge cases (should not happen for outdated packages)
  return 'patch';
}

export function isVersionSatisfied(currentVersion: string, latestVersion: string): boolean {
  // Remove version prefixes (^, ~, >=, etc.)
  const cleanCurrent = currentVersion.replace(/^[^\d]*/, '');
  const cleanLatest = latestVersion.replace(/^[^\d]*/, '');

  // If versions are exactly the same, it's satisfied
  if (cleanCurrent === cleanLatest) return true;

  // For ^ prefix, check if major version is the same and current >= latest
  if (currentVersion.startsWith('^')) {
    const [currentMajor] = cleanCurrent.split('.');
    const [latestMajor] = cleanLatest.split('.');
    return currentMajor === latestMajor;
  }

  return false;
}
