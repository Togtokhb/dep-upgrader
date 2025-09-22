import { getVersionChangeType, isVersionSatisfied } from './version';

/**
 * Parse Gemfile to extract dependencies
 */
function parseGemfile(gemfileContent: string): Record<string, string> {
  const dependencies: Record<string, string> = {};

  // Split into lines and process each gem declaration
  const lines = gemfileContent.split('\n');

  for (const line of lines) {
    const trimmedLine = line.trim();

    // Skip comments and non-gem lines
    if (!trimmedLine.startsWith('gem ')) continue;

    // Match gem with version constraint like: gem "sinatra", "~> 3.0"
    const gemWithVersionMatch = trimmedLine.match(/gem\s+['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]/);
    if (gemWithVersionMatch) {
      const [, name, version] = gemWithVersionMatch;
      // Extract version number from constraints like "~> 3.0", ">= 1.0"
      const versionMatch = version.match(/([0-9]+(?:\.[0-9]+)*(?:\.[0-9]+)?)/);
      if (versionMatch) {
        dependencies[name] = versionMatch[1];
      }
      continue;
    }

    // Match gem without version like: gem "thin"
    const gemWithoutVersionMatch = trimmedLine.match(/gem\s+['"]([^'"]+)['"]/);
    if (gemWithoutVersionMatch) {
      const [, name] = gemWithoutVersionMatch;
      dependencies[name] = 'latest'; // Will be replaced with actual latest version
    }
  }

  return dependencies;
}

/**
 * Fetch latest version from RubyGems
 */
async function fetchLatestVersion(gemName: string): Promise<string | null> {
  try {
    const url = `https://rubygems.org/api/v1/gems/${gemName}.json`;

    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();
    return data.version || null;
  } catch {
    return null;
  }
}

/**
 * Check Ruby/Bundler dependencies for outdated versions
 */
export async function checkRuby(gemfileContent: string): Promise<OutdatedDependencies> {
  const dependencies = parseGemfile(gemfileContent);

  if (Object.keys(dependencies).length === 0) {
    throw new Error('No dependencies found in Gemfile');
  }

  const outdated: OutdatedDependencies = {};
  const checks = Object.entries(dependencies).map(async ([gemName, currentVersion]) => {
    try {
      const latestVersion = await fetchLatestVersion(gemName);

      if (latestVersion) {
        // For gems without version (marked as 'latest'), always show as outdated
        if (currentVersion === 'latest' || !isVersionSatisfied(currentVersion, latestVersion)) {
          const changeType =
            currentVersion === 'latest'
              ? 'minor' // Default to minor for gems without version
              : getVersionChangeType(currentVersion, latestVersion);
          outdated[gemName] = {
            current: currentVersion === 'latest' ? 'unspecified' : currentVersion,
            latest: latestVersion,
            changeType
          };
        }
      }
    } catch {}
  });

  await Promise.all(checks);
  return outdated;
}
