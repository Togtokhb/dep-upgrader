/**
 * Detects the framework/language based on dependency file content
 */
export async function detectFramework(content: string): Promise<SupportedFramework> {
  if (!content) return 'unknown';

  // Check for JSON files (JavaScript/PHP)
  try {
    const json = JSON.parse(content);
    // Check for package.json (JavaScript/Node.js)
    if (json.dependencies || json.devDependencies) return 'javascript';
    // Check for composer.json (PHP)
    if (json.require || json['require-dev']) return 'php';
  } catch {}

  // Check for requirements.txt (Python)
  if (/^[a-zA-Z0-9_-]+(==|>=|<=|~=|>|<)[0-9.]+/m.test(content)) {
    return 'python';
  }

  // Check for pom.xml (Java)
  if (/<project[\s>]/.test(content) && /<dependency>/.test(content)) {
    return 'java';
  }

  // Check for Gemfile (Ruby)
  if (/gem\s+['"][a-zA-Z0-9_-]+['"]/.test(content)) {
    return 'ruby';
  }

  // Check for go.mod (Go)
  if (/^module\s+/.test(content) && /require\s*\(/.test(content)) {
    return 'go';
  }

  return 'unknown';
}
