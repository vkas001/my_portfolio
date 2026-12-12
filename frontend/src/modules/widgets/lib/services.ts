import type { GitHubStats } from '@shared/types';
import { http } from '@/lib/api/httpClient';

export function normalizeGitHubUsername(value?: string): string {
  const handle = (value ?? '')
    .trim()
    .replace(/^@/, '')
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .split(/[/?#]/)[0];

  return /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(handle) ? handle : '';
}

/** Fetch GitHub stats; null when unreachable (widget falls back to seeds). */
export async function fetchGitHubStats(username?: string): Promise<GitHubStats | null> {
  try {
    const query = username ? `?username=${encodeURIComponent(username)}` : '';
    return await http.get<GitHubStats>(`/github/stats${query}`);
  } catch {
    return null;
  }
}