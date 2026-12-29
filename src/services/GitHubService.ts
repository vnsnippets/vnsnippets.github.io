import type { GitHubOrganization, GitHubRepository } from "../types";

const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "astro-github-showcase",
    ...(import.meta.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${import.meta.env.GITHUB_TOKEN}` }
        : {}),
};

export async function hydrateRepositories(
    repos: GitHubRepository[]
): Promise<GitHubRepository[]> {
    return Promise.all(
        repos.map(async (repo) => {
            const match = repo.Url.match(/github\.com\/([^/]+)\/([^/?#]+)/i);
            if (!match) return repo;
            const [, owner, name] = match;

            try {
                const res = await fetch(`https://api.github.com/repos/${owner}/${name}`, {
                    headers,
                });
                if (!res.ok) {
  console.warn(`[github] ${owner}/${name} -> ${res.status}`);
  return repo;
}
                const data = await res.json();
                return {
                    ...repo,
                    Description: data.description ?? repo.Description,
                    Language: data.language ?? repo.Language,
                };
            } catch {
                return repo;
            }
        })
    );
}

export async function hydrateOrganizations(
    orgs: GitHubOrganization[]
): Promise<GitHubOrganization[]> {
    return Promise.all(
        orgs.map(async (org) => {
            try {
                const res = await fetch(`https://api.github.com/orgs/${org.Name}`, {
                    headers,
                });
                if (!res.ok) return org;

                const data = await res.json();
                return {
                    ...org,
                    Description: data.description ?? org.Description,
                    Avatar: data.avatar_url ?? org.Avatar,
                };
            } catch {
                return org;
            }
        })
    );
}