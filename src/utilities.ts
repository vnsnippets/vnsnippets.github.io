import Site from "Content:/site.json";
import { getCollection } from "astro:content";
import { hydrateOrganizations, hydrateRepositories } from "Services:/GitHubService";
import type {
    CollectionTypes,
    GitHubOrganization,
    GitHubRepository,
    GitHubSiteData,
    PageMetadata,
} from "./types";

export const SiteSettings = Site;

export const GetGitHubSettings = async (): Promise<GitHubSiteData> => {
    const github = (SiteSettings as typeof SiteSettings & { GitHub?: Partial<GitHubSiteData> }).GitHub;
    const username = github?.Username ?? "";

    const rawRepos = (github?.Repositories ?? []) as GitHubRepository[];
    const rawOrgs = (github?.Organizations ?? []) as GitHubOrganization[];

    const [Repositories, Organizations] = await Promise.all([
        hydrateRepositories(rawRepos),
        hydrateOrganizations(rawOrgs),
    ]);

    return {
        Username: username,
        ProfileUrl: github?.ProfileUrl ?? (username ? `https://github.com/${username}` : ""),
        Bio: github?.Bio,
        RepositoriesSectionTitle: github?.RepositoriesSectionTitle ?? "Selected Repositories",
        OrganizationsSectionTitle: github?.OrganizationsSectionTitle ?? "Organizations",
        Repositories,
        Organizations,
    };
};

export const GetPageProperties = <T extends Record<string, any>>(path: string) => {
    const pages = SiteSettings.Pages as unknown as Record<string, { Metadata: PageMetadata } & T>;
    const normalizedPath = path === "/" ? path : path.replace(/\/$/, "");
    return pages[normalizedPath];
};

export const FilterDraftsOnProduction = ({ data }: { data: { Draft?: boolean } }) => {
    return import.meta.env.PROD ? data.Draft !== true : true;
};

export const GetProductionArticles = async (filter: boolean = false) : Promise<CollectionTypes.Article[]> => {
    return await getCollection("Articles", (filter) ? FilterDraftsOnProduction : undefined)
}

export const GetArticleSeries = async (): Promise<string[]> => {
    return [
        ...new Set(
            (await GetProductionArticles())
                .map((article) => article.data.Series)
                .filter((series): series is string => !!series)
        )
    ];
} 

export const GetArticleLink = (id: string) => `${SiteSettings.Articles.DefaultPath}/${Slugify(id)}`;
export const GetSeriesLink = (id: string) => `${SiteSettings.Articles.SeriesPagePath}/${Slugify(id)}`;

export const ToShortDate = (e: Date) => {
    return e.toISOString().split("T")[0]
}

export const ToDescriptiveDate = (e: Date) => {
    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "2-digit",
        year: "numeric"
    }).format(e);
}

export const Slugify = (e: string) => e.trim().toLowerCase().replace(/\s+/g, "-");

export const GetReadingTime = (content: string, wordsPerMinute = 250) : number => {
    if (!content) return 0;

    const cleanText = content
        .replace(/```[\s\S]*?```/g, '') // Remove multi-line code blocks
        .replace(/`[^`]*`/g, '')        // Remove inline code tags
        .replace(/[#*_~[\]()]/g, '')    // Remove markdown symbols (#, *, _, etc.)
        .replace(/\s+/g, ' ')           // Normalize multiple spaces/newlines into a single space
        .trim();

    const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute); // Round up to the nearest minute

    return minutes;
}