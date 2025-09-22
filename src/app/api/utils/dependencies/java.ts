import { getVersionChangeType, isVersionSatisfied } from './version';

/**
 * Parse Maven pom.xml to extract dependencies
 */
function parsePomXml(pomContent: string): Record<string, string> {
  const dependencies: Record<string, string> = {};
  
  // Simple regex-based parsing for dependencies
  const dependencyPattern = /<dependency>[\s\S]*?<\/dependency>/g;
  const matches = pomContent.match(dependencyPattern) || [];
  
  matches.forEach(depBlock => {
    const groupIdMatch = depBlock.match(/<groupId>(.*?)<\/groupId>/);
    const artifactIdMatch = depBlock.match(/<artifactId>(.*?)<\/artifactId>/);
    const versionMatch = depBlock.match(/<version>(.*?)<\/version>/);
    
    if (groupIdMatch && artifactIdMatch && versionMatch) {
      const groupId = groupIdMatch[1].trim();
      const artifactId = artifactIdMatch[1].trim();
      const version = versionMatch[1].trim();
      
      // Skip if version contains variables like ${project.version}
      if (!version.includes('${')) {
        const key = `${groupId}:${artifactId}`;
        dependencies[key] = version;
      }
    }
  });
  
  return dependencies;
}

/**
 * Fetch latest version from Maven Central
 */
async function fetchLatestVersion(groupId: string, artifactId: string): Promise<string | null> {
  try {
    const query = `g:"${groupId}" AND a:"${artifactId}"`;
    const url = `https://search.maven.org/solrsearch/select?q=${encodeURIComponent(query)}&rows=1&wt=json`;
    
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const data = await response.json();
    const docs = data.response?.docs;
    
    if (docs && docs.length > 0) {
      return docs[0].latestVersion || docs[0].v;
    }
    
    return null;
  } catch {
    return null;
  }
}

/**
 * Check Java/Maven dependencies for outdated versions
 */
export async function checkJava(pomXml: string): Promise<OutdatedDependencies> {
  const dependencies = parsePomXml(pomXml);
  
  if (Object.keys(dependencies).length === 0) {
    throw new Error('No dependencies found in pom.xml');
  }
  
  const outdated: OutdatedDependencies = {};
  const checks = Object.entries(dependencies).map(async ([key, currentVersion]) => {
    try {
      const [groupId, artifactId] = key.split(':');
      const latestVersion = await fetchLatestVersion(groupId, artifactId);
      
      if (latestVersion && !isVersionSatisfied(currentVersion, latestVersion)) {
        const changeType = getVersionChangeType(currentVersion, latestVersion);
        outdated[key] = {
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