import { getVersionChangeType, isVersionSatisfied } from './version';

function parseRequirements(content: string): RequirementsTXT {
  const lines = content.split('\n');
  const dependencies = lines
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [name, version] = line.split('==');
      return { name: name.trim(), version: version?.trim() || '' };
    });

  return { dependencies };
}

export async function checkPython(requirementsTxt: string): Promise<OutdatedDependencies> {
  const requirements = parseRequirements(requirementsTxt);

  if (requirements.dependencies.length === 0) {
    throw new Error('No dependencies found in requirements.txt');
  }

  const outdated: OutdatedDependencies = {};
  const checks = requirements.dependencies.map(async ({ name, version }) => {
    if (!version) return; // Skip if no version specified
    try {
      const resp = await fetch(`https://pypi.org/pypi/${name}/json`);
      if (!resp.ok) return;
      const data = await resp.json();
      const latestVersion = data.info.version;
      if (latestVersion && !isVersionSatisfied(version, latestVersion)) {
        const changeType = getVersionChangeType(version, latestVersion);
        outdated[name] = {
          current: version,
          latest: latestVersion,
          changeType
        };
      }
    } catch {}
  });

  await Promise.all(checks);
  return outdated;
}
