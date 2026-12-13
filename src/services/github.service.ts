import { env } from "../config/env.js";
import { NotFoundError, UpstreamError } from "../types/errors.js";

export interface GitHubRepoSummary {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  primary_language: string | null;
  languages: Record<string, number>;
  topics: string[];
  stars: number;
  forks: number;
  is_fork: boolean;
  is_archived: boolean;
  pushed_at: string | null;
  updated_at: string;
}

export interface GitHubCommitFrequency {
  username: string;
  sampled_repos: string[];
  recent_push_events: number;
  commits_last_30_days: number;
  commits_last_90_days: number;
  active_days_last_90_days: number;
  avg_commits_per_week: number;
  last_commit_at: string | null;
  consistency: "low" | "moderate" | "high";
}

export interface VerifiedCodingStack {
  username: string;
  public_repos_analyzed: number;
  original_repos_count: number;
  primary_languages: Array<{
    language: string;
    bytes: number;
    percentage: number;
    repo_count: number;
  }>;
  topics_and_frameworks: string[];
  total_stars: number;
}

interface GitHubApiUser {
  login: string;
  public_repos: number;
  followers: number;
}

interface GitHubApiRepo {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string | null;
  updated_at: string;
}

interface GitHubApiEvent {
  type: string;
  created_at: string;
  repo?: { name: string };
  payload?: {
    size?: number;
    commits?: Array<{ sha: string }>;
  };
}

interface GitHubApiCommit {
  commit: {
    author: { date?: string } | null;
  };
}

export class GitHubService {
  private readonly baseUrl = "https://api.github.com";

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "CareerPath-AI-Backend/1.0",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
    }
    return headers;
  }

  private async requestJson<T>(path: string): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        headers: this.buildHeaders(),
        signal: AbortSignal.timeout(10_000),
      });
    } catch (err) {
      throw new UpstreamError(
        `Failed to reach GitHub API: ${err instanceof Error ? err.message : "network error"}`
      );
    }

    if (response.status === 404) {
      throw new NotFoundError(`GitHub resource not found (${path})`);
    }
    if (response.status === 403 || response.status === 429) {
      throw new UpstreamError(
        "GitHub API rate limit exceeded. Configure GITHUB_TOKEN or try again later.",
        429
      );
    }
    if (!response.ok) {
      throw new UpstreamError(
        `GitHub API returned status ${response.status}`,
        502
      );
    }

    return (await response.json()) as T;
  }

  async ensureUserExists(username: string): Promise<GitHubApiUser> {
    try {
      return await this.requestJson<GitHubApiUser>(
        `/users/${encodeURIComponent(username)}`
      );
    } catch (err) {
      if (err instanceof NotFoundError) {
        throw new NotFoundError(`GitHub user '${username}' does not exist`);
      }
      throw err;
    }
  }

  async fetchUserRepos(
    username: string,
    limit = 15
  ): Promise<GitHubRepoSummary[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 30);
    await this.ensureUserExists(username);

    const rawRepos = await this.requestJson<GitHubApiRepo[]>(
      `/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=${safeLimit}&type=owner`
    );

    const nonForkTop = rawRepos.filter((r) => !r.fork).slice(0, 6);
    const languageResults = await Promise.allSettled(
      nonForkTop.map((repo) =>
        this.requestJson<Record<string, number>>(
          `/repos/${repo.full_name}/languages`
        )
      )
    );

    const languagesByRepo = new Map<string, Record<string, number>>();
    nonForkTop.forEach((repo, idx) => {
      const result = languageResults[idx];
      if (result && result.status === "fulfilled") {
        languagesByRepo.set(repo.full_name, result.value);
      }
    });

    return rawRepos.map((repo) => ({
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description,
      html_url: repo.html_url,
      primary_language: repo.language,
      languages: languagesByRepo.get(repo.full_name) ?? {},
      topics: repo.topics ?? [],
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      is_fork: repo.fork,
      is_archived: repo.archived,
      pushed_at: repo.pushed_at,
      updated_at: repo.updated_at,
    }));
  }

  async fetchCommitFrequency(
    username: string,
    repoNames?: string[]
  ): Promise<GitHubCommitFrequency> {
    await this.ensureUserExists(username);

    const now = Date.now();
    const ms30d = 30 * 24 * 60 * 60 * 1000;
    const ms90d = 90 * 24 * 60 * 60 * 1000;

    let targetRepos = repoNames?.filter(Boolean).slice(0, 4) ?? [];
    if (targetRepos.length === 0) {
      const repos = await this.requestJson<GitHubApiRepo[]>(
        `/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=8&type=owner`
      );
      targetRepos = repos
        .filter((r) => !r.fork && !r.archived)
        .slice(0, 4)
        .map((r) => r.name);
    }

    const [eventsResult, ...repoCommitsResults] = await Promise.allSettled([
      this.requestJson<GitHubApiEvent[]>(
        `/users/${encodeURIComponent(username)}/events/public?per_page=100`
      ),
      ...targetRepos.map((repo) =>
        this.requestJson<GitHubApiCommit[]>(
          `/repos/${encodeURIComponent(username)}/${encodeURIComponent(repo)}/commits?author=${encodeURIComponent(username)}&per_page=30`
        )
      ),
    ]);

    const activeDayKeys = new Set<string>();
    let commits30d = 0;
    let commits90d = 0;
    let recentPushEvents = 0;
    let latestTimestamp = 0;

    if (eventsResult.status === "fulfilled") {
      for (const event of eventsResult.value) {
        if (event.type !== "PushEvent") continue;
        recentPushEvents += 1;
        const ts = Date.parse(event.created_at);
        if (Number.isNaN(ts)) continue;
        if (ts > latestTimestamp) latestTimestamp = ts;

        const commitCount =
          event.payload?.size ?? event.payload?.commits?.length ?? 1;
        const age = now - ts;
        if (age <= ms90d) {
          commits90d += commitCount;
          activeDayKeys.add(event.created_at.slice(0, 10));
        }
        if (age <= ms30d) {
          commits30d += commitCount;
        }
      }
    }

    // Supplement with direct repo commit dates if public events are sparse
    let repoCommit30d = 0;
    let repoCommit90d = 0;
    for (const res of repoCommitsResults) {
      if (res.status !== "fulfilled") continue;
      for (const item of res.value) {
        const dateStr = item.commit.author?.date;
        if (!dateStr) continue;
        const ts = Date.parse(dateStr);
        if (Number.isNaN(ts)) continue;
        if (ts > latestTimestamp) latestTimestamp = ts;

        const age = now - ts;
        if (age <= ms90d) {
          repoCommit90d += 1;
          activeDayKeys.add(dateStr.slice(0, 10));
        }
        if (age <= ms30d) {
          repoCommit30d += 1;
        }
      }
    }

    const total30d = Math.max(commits30d, repoCommit30d);
    const total90d = Math.max(commits90d, repoCommit90d);
    const avgPerWeek = Number((total90d / 12.85).toFixed(2));

    let consistency: "low" | "moderate" | "high" = "low";
    if (activeDayKeys.size >= 20 || avgPerWeek >= 5) {
      consistency = "high";
    } else if (activeDayKeys.size >= 6 || avgPerWeek >= 1.5) {
      consistency = "moderate";
    }

    return {
      username,
      sampled_repos: targetRepos,
      recent_push_events: recentPushEvents,
      commits_last_30_days: total30d,
      commits_last_90_days: total90d,
      active_days_last_90_days: activeDayKeys.size,
      avg_commits_per_week: avgPerWeek,
      last_commit_at:
        latestTimestamp > 0 ? new Date(latestTimestamp).toISOString() : null,
      consistency,
    };
  }

  async verifyCodingStack(username: string): Promise<VerifiedCodingStack> {
    const repos = await this.fetchUserRepos(username, 20);
    const originalRepos = repos.filter((r) => !r.is_fork);

    const languageBytes = new Map<string, number>();
    const languageRepoCount = new Map<string, number>();
    const topicsSet = new Set<string>();
    let totalStars = 0;

    for (const repo of originalRepos) {
      totalStars += repo.stars;
      for (const topic of repo.topics) {
        topicsSet.add(topic.toLowerCase());
      }

      const entries = Object.entries(repo.languages);
      if (entries.length > 0) {
        for (const [lang, bytes] of entries) {
          languageBytes.set(lang, (languageBytes.get(lang) ?? 0) + bytes);
          languageRepoCount.set(lang, (languageRepoCount.get(lang) ?? 0) + 1);
        }
      } else if (repo.primary_language) {
        languageBytes.set(
          repo.primary_language,
          (languageBytes.get(repo.primary_language) ?? 0) + 1024
        );
        languageRepoCount.set(
          repo.primary_language,
          (languageRepoCount.get(repo.primary_language) ?? 0) + 1
        );
      }
    }

    const totalBytes = Array.from(languageBytes.values()).reduce(
      (sum, b) => sum + b,
      0
    );

    const primaryLanguages = Array.from(languageBytes.entries())
      .map(([language, bytes]) => ({
        language,
        bytes,
        percentage:
          totalBytes > 0 ? Number(((bytes / totalBytes) * 100).toFixed(1)) : 0,
        repo_count: languageRepoCount.get(language) ?? 1,
      }))
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 10);

    return {
      username,
      public_repos_analyzed: repos.length,
      original_repos_count: originalRepos.length,
      primary_languages: primaryLanguages,
      topics_and_frameworks: Array.from(topicsSet).slice(0, 25),
      total_stars: totalStars,
    };
  }
}

export const githubService = new GitHubService();
