import { checkJavaScript } from './javascript';
import { checkPython } from './python';
import { checkJava } from './java';
import { checkPhp } from './php';
import { checkRuby } from './ruby';
import { checkGo } from './go';

// Group dependency checking functions in a single object
export const dependencies = {
  // Check JavaScript/Node.js dependencies from package.json
  checkJavaScript,

  // Check Python dependencies from requirements.txt
  checkPython,

  // Check Java/Maven dependencies from pom.xml
  checkJava,

  // Check PHP/Composer dependencies from composer.json
  checkPhp,

  // Check Ruby/Bundler dependencies from Gemfile
  checkRuby,

  // Check Go dependencies from go.mod
  checkGo,

  // Helper function to format version differences
  formatChangelog: (outdated: OutdatedDependencies): string => {
    return Object.entries(outdated)
      .map(([name, versions]) => `- ${name}: ${versions.current} → ${versions.latest}`)
      .join('\n');
  }
};

// Types are globally available from types.d.ts
