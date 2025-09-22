import { getVersionChangeType, isVersionSatisfied } from './version';

/**
 * Parse composer.json to extract dependencies
 */
function parseComposerJson(composerContent: string): Record<string, string> {
  try {
    const composer = JSON.parse(composerContent);
    const dependencies: Record<string, string> = {
      ...composer.require,
      ...composer['require-dev']
    };
    
    // Filter out PHP version and platform requirements
    const filtered: Record<string, string> = {};
    Object.entries(dependencies).forEach(([name, version]) => {
      if (!name.startsWith('php') && !name.startsWith('ext-') && typeof version === 'string') {
        // Remove version constraints like ^, ~, >=, etc. for comparison
        const cleanVersion = version.replace(/^[\^~>=<]+/, '');
        if (cleanVersion && !cleanVersion.includes('*')) {
          filtered[name] = cleanVersion;
        }
      }
    });
    
    return filtered;
  } catch {
    throw new Error('Invalid composer.json format');
  }
}

/**
 * Fetch latest version from Packagist
 */
async function fetchLatestVersion(packageName: string): Promise<string | null> {
  try {
    const url = `https://repo.packagist.org/p2/${packageName}.json`;
    
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const data = await response.json();
    const packages = data.packages?.[packageName];
    
    if (packages && Array.isArray(packages)) {
      // Find the latest stable version (not dev versions)
      const stableVersions = packages.filter(pkg => 
        !pkg.version.includes('dev') && 
        !pkg.version.includes('alpha') && 
        !pkg.version.includes('beta') && 
        !pkg.version.includes('RC')
      );
      
      if (stableVersions.length > 0) {
        // Sort by version and get the latest
        return stableVersions[0].version.replace(/^v/, '');
      }
    }
    
    return null;
  } catch {
    return null;
  }
}

/**
 * Check PHP/Composer dependencies for outdated versions
 */
export async function checkPhp(composerJson: string): Promise<OutdatedDependencies> {
  const dependencies = parseComposerJson(composerJson);
  
  if (Object.keys(dependencies).length === 0) {
    throw new Error('No dependencies found in composer.json');
  }
  
  const outdated: OutdatedDependencies = {};
  const checks = Object.entries(dependencies).map(async ([packageName, currentVersion]) => {
    try {
      const latestVersion = await fetchLatestVersion(packageName);
      
      if (latestVersion && !isVersionSatisfied(currentVersion, latestVersion)) {
        const changeType = getVersionChangeType(currentVersion, latestVersion);
        outdated[packageName] = {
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