/**
 * Git repository utilities for fetching dependency files
 */
import { fetchGitHubFile } from './github';
import { fetchGitLabFile } from './gitlab';

interface GitRepoInfo {
  owner: string;
  repo: string;
  provider: 'github' | 'gitlab';
}

/**
 * Parse Git URL to extract repository information
 */
function parseGitUrl(gitUrl: string): GitRepoInfo {
  // Remove .git suffix if present
  const cleanUrl = gitUrl.replace(/\.git$/, '');

  // GitHub patterns
  const githubMatch = cleanUrl.match(/github\.com[\/:]([^\/]+)\/([^\/]+)/);
  if (githubMatch) {
    return {
      owner: githubMatch[1],
      repo: githubMatch[2],
      provider: 'github'
    };
  }

  // GitLab patterns
  const gitlabMatch = cleanUrl.match(/gitlab\.com[\/:]([^\/]+)\/([^\/]+)/);
  if (gitlabMatch) {
    return {
      owner: gitlabMatch[1],
      repo: gitlabMatch[2],
      provider: 'gitlab'
    };
  }

  throw new Error('Unsupported Git provider. Only GitHub and GitLab are supported.');
}

/**
 * Find and fetch dependency file from Git repository
 */
async function fetchDependencyFile(gitUrl: string, accessToken?: string): Promise<string> {
  const repoInfo = parseGitUrl(gitUrl);
  const dependencyFiles = ['package.json', 'requirements.txt', 'pom.xml', 'composer.json', 'Gemfile', 'go.mod'];

  for (const fileName of dependencyFiles) {
    try {
      let content: string;

      if (repoInfo.provider === 'github') {
        content = await fetchGitHubFile(repoInfo.owner, repoInfo.repo, fileName, accessToken);
      } else {
        content = await fetchGitLabFile(repoInfo.owner, repoInfo.repo, fileName, accessToken);
      }

      return content;
    } catch (error: any) {
      // Continue to next file if current one is not found
      if (error.message.includes('not found')) {
        continue;
      }
      // Re-throw other errors (API errors, etc.)
      throw error;
    }
  }

  throw new Error('No supported dependency files found in repository');
}

export const git = {
  fetchDependencyFile
};
