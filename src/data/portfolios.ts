export type Tech = {
  name: string;
  version: string;
  icon: string;
};

export type Section = {
  id: string;
  title: string;
  body: string;
  image?: string;
};

export type Portfolio = {
  id: string;
  title: string;
  description: string;
  detail: string;
  body: string;
  sections?: Section[];
  techs: Tech[];
  url: string;
  github?: string;
  thumbnail?: string;
};

export type PortfolioSummary = Pick<Portfolio, "id" | "title" | "description" | "techs" | "thumbnail" | "sections"> & { hasThumbnail?: boolean };

export const portfolios: Portfolio[] = [];
