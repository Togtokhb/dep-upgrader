/**
 * GitLab API utilities for fetching repository files
 */

/**
 * Fetch file content from GitLab repository
 */
export async function fetchGitLabFile(owner: string, repo: string, filePath: string, accessToken?: string): Promise<string> {
  const projectId = encodeURIComponent(`${owner}/${repo}`);
  const encodedPath = encodeURIComponent(filePath);
  const url = `https://gitlab.com/api/v4/projects/${projectId}/repository/files/${encodedPath}/raw`;

  const headers: Record<string, string> = {};

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(url, { headers });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`File ${filePath} not found in repository`);
    }
    throw new Error(`GitLab API error: ${response.statusText}`);
  }

  return await response.text();
}