import { getVersionChangeType, isVersionSatisfied } from './version';

/**
 * Parse go.mod to extract dependencies
 */
function parseGoMod(goModContent: string): Record<string, string> {
  const dependencies: Record<string, string> = {};
  
  // Parse require block
  const requireBlockMatch = goModContent.match(/require\s*\(([\s\S]*?)\)/);
  if (requireBlockMatch) {
    const requireBlock = requireBlockMatch[1];
    const depPattern = /([^\s]+)\s+v([^\s]+)/g;
    
    let match;
    while ((match = depPattern.exec(requireBlock)) !== null) {
      const [, moduleName, version] = match;
      dependencies[moduleName] = version;
    }
  }
  
  // Parse single require statements
  const singleRequirePattern = /require\s+([^\s]+)\s+v([^\s]+)/g;
  let match;
  while ((match = singleRequirePattern.exec(goModContent)) !== null) {
    const [, moduleName, version] = match;
    dependencies[moduleName] = version;
  }
  
  return dependencies;
}

/**
 * Fetch latest version from Go proxy
 */
async function fetchLatestVersion(moduleName: string): Promise<string | null> {
  try {
    // Use Go proxy to get latest version
    const url = `https://proxy.golang.org/${moduleName}/@latest`;
    
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const data = await response.json();
    return data.Version?.replace(/^v/, '') || null;
  } catch {
    return null;
  }
}

/**
 * Check Go dependencies for outdated versions
 */
export async function checkGo(goModContent: string): Promise<OutdatedDependencies> {
  const dependencies = parseGoMod(goModContent);
  
  if (Object.keys(dependencies).length === 0) {
    throw new Error('No dependencies found in go.mod');
  }
  
  const outdated: OutdatedDependencies = {};
  const checks = Object.entries(dependencies).map(async ([moduleName, currentVersion]) => {
    try {
      const latestVersion = await fetchLatestVersion(moduleName);
      
      if (latestVersion && !isVersionSatisfied(currentVersion, latestVersion)) {
        const changeType = getVersionChangeType(currentVersion, latestVersion);
        outdated[moduleName] = {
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