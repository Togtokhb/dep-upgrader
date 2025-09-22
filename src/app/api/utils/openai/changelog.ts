import { client } from './client';
import logger from '../logger';

/**
 * Generates a default changelog without using OpenAI
 */
function generateDefaultChangelog(framework: SupportedFramework, outdated: OutdatedDependencies): string {
  const getChangeTypeIcon = (type: VersionChangeType) => {
    switch (type) {
      case 'major':
        return '🔴';
      case 'minor':
        return '🟡';
      case 'patch':
        return '🟢';
    }
  };

  const getChangeTypeDescription = (type: VersionChangeType) => {
    switch (type) {
      case 'major':
        return 'Breaking changes may be present. Review documentation carefully.';
      case 'minor':
        return 'New features added. Generally backward compatible.';
      case 'patch':
        return 'Bug fixes and security patches. Safe to update.';
    }
  };

  const getResourceLinks = (dep: string, framework: SupportedFramework) => {
    switch (framework) {
      case 'javascript':
        return `[Changelog](https://www.npmjs.com/package/${dep}?activeTab=versions) | [NPM](https://www.npmjs.com/package/${dep})`;
      case 'python':
        return `[Changelog](https://pypi.org/project/${dep}/#history) | [PyPI](https://pypi.org/project/${dep}/)`;
      case 'java':
        const [groupId, artifactId] = dep.split(':');
        return `[Maven Central](https://search.maven.org/artifact/${groupId}/${artifactId}) | [Versions](https://search.maven.org/artifact/${groupId}/${artifactId})`;
      case 'php':
        return `[Packagist](https://packagist.org/packages/${dep}) | [Versions](https://packagist.org/packages/${dep}#versions)`;
      case 'ruby':
        return `[RubyGems](https://rubygems.org/gems/${dep}) | [Versions](https://rubygems.org/gems/${dep}/versions)`;
      case 'go':
        return `[Go Packages](https://pkg.go.dev/${dep}) | [Versions](https://pkg.go.dev/${dep}?tab=versions)`;
      default:
        return `[Package Info](https://www.npmjs.com/package/${dep})`;
    }
  };

  const groupedChanges = Object.entries(outdated).reduce((acc, [dep, versions]) => {
    if (!acc[versions.changeType]) acc[versions.changeType] = [];
    acc[versions.changeType].push([dep, versions]);
    return acc;
  }, {} as Record<VersionChangeType, Array<[string, DependencyVersion]>>);

  let changelog = `# 📦 Dependency Updates\n\n`;

  // Add summary
  const totalUpdates = Object.keys(outdated).length;
  changelog += `## 📊 Summary\n\n`;
  changelog += `Found **${totalUpdates}** outdated dependencies:\n\n`;

  (['major', 'minor', 'patch'] as VersionChangeType[]).forEach((type) => {
    const count = groupedChanges[type]?.length || 0;
    if (count > 0) {
      changelog += `- ${getChangeTypeIcon(type)} **${count}** ${type} update${count > 1 ? 's' : ''}\n`;
    }
  });

  if (totalUpdates === 0) {
    return changelog;
  }

  changelog += '\n---\n\n';

  // Add detailed changes by type
  (['major', 'minor', 'patch'] as VersionChangeType[]).forEach((type) => {
    const changes = groupedChanges[type];
    if (!changes?.length) return;

    changelog += `## ${getChangeTypeIcon(type)} ${type.charAt(0).toUpperCase() + type.slice(1)} Updates\n\n`;
    changelog += `> ${getChangeTypeDescription(type)}\n\n`;

    changes.forEach(([dep, versions]) => {
      changelog += `### ${dep}\n\n`;
      changelog += `- **Current:** \`${versions.current}\`\n`;
      changelog += `- **Latest:** \`${versions.latest}\`\n`;
      changelog += `- **Resources:** ${getResourceLinks(dep, framework)}\n\n`;
    });
  });

  changelog += '---\n\n';
  changelog += '## 💡 Next Steps\n\n';
  changelog += '1. **Review** the changes above, especially major updates\n';
  changelog += '2. **Test** your application after updating\n';
  changelog += '3. **Update** your package manager file\n';
  changelog += '4. **Run** your test suite to ensure compatibility\n';

  return changelog;
}

/**
 * Generates a changelog prompt from outdated dependencies
 */
function generateDependencyPrompt(framework: SupportedFramework, outdated: OutdatedDependencies): string {
  let prompt = `Generate a changelog for the following dependency updates in ${framework}:\n`;

  for (const [dep, versions] of Object.entries(outdated)) {
    prompt += `- ${dep}: ${versions.current} → ${versions.latest}\n`;
  }

  prompt += '\nProvide a professional changelog in markdown format for each updated dependency. Include:\n';
  prompt += '1. Notable features and improvements\n';
  prompt += '2. Breaking changes (if any)\n';
  prompt += '3. Security fixes\n';
  prompt += '4. Deprecations\n';

  return prompt;
}

export async function generateChangelog(
  framework: SupportedFramework,
  outdated: OutdatedDependencies
): Promise<string> {
  // Return default changelog if OpenAI is not available
  if (!client) {
    logger.warn('OpenAI API key not found. Using default changelog generation.');
    return generateDefaultChangelog(framework, outdated);
  }

  try {
    const prompt = generateDependencyPrompt(framework, outdated);
    const systemMessage = 'You are a helpful assistant that generates changelogs for dependency updates.';
    const response = await client.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: prompt }
      ],
      max_tokens: 500,
      temperature: 0.7
    });
    return response.choices[0].message?.content || '';
  } catch (error) {
    logger.error('OpenAI changelog error', { error });
    // Fallback to default changelog if API call fails
    return generateDefaultChangelog(framework, outdated);
  }
}
