/**
 * GitHub API utilities for fetching repository files
 */

/**
 * Fetch file content from GitHub repository
 */
export async function fetchGitHubFile(owner: string, repo: string, filePath: string, accessToken?: string): Promise<string> {
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'dep-upgrader'
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`File ${filePath} not found in repository`);
    }
    throw new Error(`GitHub API error: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.type !== 'file') {
    throw new Error(`${filePath} is not a file`);
  }

  // Decode base64 content
  return Buffer.from(data.content, 'base64').toString('utf-8');
}