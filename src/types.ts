import type { CollectionEntry } from "astro:content";

export type PageMetadata = {
    // Core SEO
    Title: string;
    Description?: string;

    // Open Graph & Socials
    OpenGraph?: {
        Type?: "website" | "article" | "profile",
        Image?: { Source: string, Caption: string }
    }

    // Robots & Visibility
    Hidden?: boolean;

    // Schema Structured Data
    Schema?: Record<string, any>;

    Keywords?: string[];
}

export type NavigationItem = {
    Hyperlink: string;
    Label?: string;
    Icon?: string;
}

export type GitHubRepository = {
    Name: string;
    Url: string;
    Description?: string;
    Language?: string;
}

export type GitHubOrganization = {
    Name: string;
    Url: string;
    Description?: string;
    Avatar?: string;
}

export type GitHubSiteData = {
    Username: string;
    ProfileUrl: string;
    Bio?: string;
    RepositoriesSectionTitle?: string;
    OrganizationsSectionTitle?: string;
    Repositories: GitHubRepository[];
    Organizations: GitHubOrganization[];
}

export type ArticleFrontmatter = {
    Title: string
    Caption: string
    Published: string
    Series?: string
    Tags?: string[]
    Cover?: string
    Draft?: boolean
} & {
    file: string,
    url: string | undefined
}

export namespace CollectionTypes {
    export type Article = CollectionEntry<"Articles">
}