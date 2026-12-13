import { GitHubStats, LeetCodeStats } from "@/types";

const FALLBACK_GITHUB: GitHubStats = {
  username: "sandyy0007",
  publicRepos: 47,
  followers: 0,
  totalStars: 2,
  topLanguages: [
    { name: "Python", count: 10 },
    { name: "JavaScript", count: 12 },
    { name: "TypeScript", count: 4 },
    { name: "HTML", count: 6 },
    { name: "C++", count: 4 },
    { name: "Java", count: 1 },
  ],
  lastUpdated: "2026-12-12",
  isLive: false,
};

const FALLBACK_LEETCODE: LeetCodeStats = {
  username: "sandeep0_007",
  totalSolved: 470,
  easySolved: 134,
  mediumSolved: 235,
  hardSolved: 101,
  ranking: 251427,
  lastUpdated: "2026-12-12",
  isLive: false,
};

export async function getGitHubStats(): Promise<GitHubStats> {
  try {
    const headers: Record<string, string> = {
      "User-Agent": "Sandeep-Engineering-Portfolio",
      Accept: "application/vnd.github+json",
    };

    const [userRes, reposRes] = await Promise.all([
      fetch("https://api.github.com/users/sandyy0007", {
        headers,
        next: { revalidate: 3600 },
      }),
      fetch("https://api.github.com/users/sandyy0007/repos?per_page=100&sort=updated", {
        headers,
        next: { revalidate: 3600 },
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      return FALLBACK_GITHUB;
    }

    const user = await userRes.json();
    const repos: Array<{ language: string | null; stargazers_count: number }> =
      await reposRes.json();

    const langMap = new Map<string, number>();
    let totalStars = 0;

    for (const repo of repos) {
      totalStars += repo.stargazers_count || 0;
      if (repo.language) {
        langMap.set(repo.language, (langMap.get(repo.language) || 0) + 1);
      }
    }

    const topLanguages = Array.from(langMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return {
      username: user.login || "sandyy0007",
      publicRepos: user.public_repos ?? FALLBACK_GITHUB.publicRepos,
      followers: user.followers ?? 0,
      totalStars,
      topLanguages: topLanguages.length > 0 ? topLanguages : FALLBACK_GITHUB.topLanguages,
      lastUpdated: new Date().toISOString().slice(0, 10),
      isLive: true,
    };
  } catch {
    return FALLBACK_GITHUB;
  }
}

export async function getLeetCodeStats(): Promise<LeetCodeStats> {
  try {
    const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
          profile { ranking }
          submitStats {
            acSubmissionNum {
              difficulty
              count
            }
          }
        }
      }
    `;

    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "Sandeep-Engineering-Portfolio",
      },
      body: JSON.stringify({
        query,
        variables: { username: "sandeep0_007" },
      }),
      next: { revalidate: 3600 },
    });

    if (!res.ok) return FALLBACK_LEETCODE;

    const json = await res.json();
    const user = json?.data?.matchedUser;
    if (!user) return FALLBACK_LEETCODE;

    const acStats: Array<{ difficulty: string; count: number }> =
      user.submitStats?.acSubmissionNum || [];
    const getCount = (diff: string) =>
      acStats.find((s) => s.difficulty === diff)?.count ?? 0;

    return {
      username: user.username || "sandeep0_007",
      totalSolved: getCount("All") || FALLBACK_LEETCODE.totalSolved,
      easySolved: getCount("Easy") || FALLBACK_LEETCODE.easySolved,
      mediumSolved: getCount("Medium") || FALLBACK_LEETCODE.mediumSolved,
      hardSolved: getCount("Hard") || FALLBACK_LEETCODE.hardSolved,
      ranking: user.profile?.ranking || FALLBACK_LEETCODE.ranking,
      lastUpdated: new Date().toISOString().slice(0, 10),
      isLive: true,
    };
  } catch {
    return FALLBACK_LEETCODE;
  }
}
