import { framework } from '../framework';
import { dependencies } from '../dependencies';
import { openai } from '../openai';
import { generateUpdateScript } from '../scripts';

/**
 * Scans content for outdated dependencies and generates changelog
 */
export async function scanDependencies(content: string): Promise<ScanResult> {
  const detectedFramework = await framework.detect(content);

  if (detectedFramework === 'unknown') {
    throw new Error('Could not detect framework from the content');
  }

  let outdated = {};
  if (detectedFramework === 'javascript') {
    outdated = await dependencies.checkJavaScript(content);
  } else if (detectedFramework === 'python') {
    outdated = await dependencies.checkPython(content);
  } else if (detectedFramework === 'java') {
    outdated = await dependencies.checkJava(content);
  } else if (detectedFramework === 'php') {
    outdated = await dependencies.checkPhp(content);
  } else if (detectedFramework === 'ruby') {
    outdated = await dependencies.checkRuby(content);
  } else if (detectedFramework === 'go') {
    outdated = await dependencies.checkGo(content);
  }

  // Generate changelog using OpenAI
  const changelog = await openai.generateChangelog(detectedFramework, outdated);
  
  // Generate update script
  const updateScript = generateUpdateScript(detectedFramework, outdated);

  return {
    framework: detectedFramework,
    outdated,
    changelog,
    updateScript
  };
}
