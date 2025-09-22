import { getVersionChangeType, isVersionSatisfied } from './version';

export async function checkJavaScript(packageJson: string): Promise<OutdatedDependencies> {
  const pkg = JSON.parse(packageJson) as PackageJSON;
  const dependencies: Record<string, string> = {
    ...pkg.dependencies,
    ...pkg.devDependencies
  };

  if (Object.keys(dependencies).length === 0) {
    throw new Error('No dependencies found in package.json');
  }

  // Fetch latest versions from npm registry in parallel
  const outdated: OutdatedDependencies = {};
  const checks = Object.entries(dependencies).map(async ([dep, currentVersion]) => {
    try {
      const resp = await fetch(`https://registry.npmjs.org/${dep}/latest`);
      if (!resp.ok) return;
      const data = await resp.json();
      const latestVersion = data.version;
      if (latestVersion && !isVersionSatisfied(currentVersion, latestVersion)) {
        const changeType = getVersionChangeType(currentVersion, latestVersion);
        outdated[dep] = {
          current: currentVersion,
          latest: latestVersion,
          changeType
        };
      }
    } catch {}
  });

  await Promise.all(checks);
  return outdated;
}
