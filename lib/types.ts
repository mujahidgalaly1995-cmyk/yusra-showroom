export type DesignImage = {
  id: string;
  url: string;
  caption?: string;
  captionAr?: string;
  captionEn?: string;
};

export type Design = {
  id: string;
  slug: string;
  title: string;
  titleAr?: string;
  titleEn?: string;
  categoryId: string;
  summary: string;
  summaryAr?: string;
  summaryEn?: string;
  description: string;
  descriptionAr?: string;
  descriptionEn?: string;
  cover: string;
  images: DesignImage[];
  year: string;
  location: string;
  locationAr?: string;
  locationEn?: string;
  servicesAr?: string[];
  servicesEn?: string[];
  area: string;
  client: string;
  clientAr?: string;
  clientEn?: string;
  services: string[];
  featured: boolean;
  status: "published" | "draft";
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  name: string;
  nameAr?: string;
  nameEn?: string;
  order: number;
};

export type Branch = {
  id: string;
  name: string;
  nameAr?: string;
  nameEn?: string;
  address: string;
  addressAr?: string;
  addressEn?: string;
  phone: string;
  hours: string;
  hoursAr?: string;
  hoursEn?: string;
  mapUrl: string;
};

export type Stat = {
  value: string;
  label: string;
  labelAr?: string;
  labelEn?: string;
};

export type ContentItem = {
  title: string;
  text: string;
};

export type SiteContent = {
  heroEyebrow: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroFloatTitle: string;
  heroFloatText: string;
  marquee: string[];
  featuredEyebrow: string;
  featuredTitle: string;
  featuredText: string;
  featuredLink: string;
  categoriesEyebrow: string;
  categoriesTitle: string;
  categoriesLink: string;
  branchesEyebrow: string;
  branchesTitle: string;
  branchesText: string;
  branchesLink: string;
  ctaEyebrow: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutTitleAccent: string;
  aboutLink: string;
  aboutTag: string;
  aboutPageTitle: string;
  storyEyebrow: string;
  storyTitle: string;
  storyText: string;
  valuesEyebrow: string;
  valuesTitle: string;
  values: ContentItem[];
  processEyebrow: string;
  processTitle: string;
  processText: string;
  steps: ContentItem[];
  experienceEyebrow: string;
  experienceTitle: string;
  experienceText: string;
  aboutCtaEyebrow: string;
  aboutCtaTitle: string;
  aboutCtaText: string;
  aboutCtaButton: string;
  contactPageTitle: string;
  contactPageSubtitle: string;
  contactFormTitle: string;
  contactFormSubtitle: string;
  contactBranchesEyebrow: string;
  contactBranchesTitle: string;
  contactBranchesText: string;
  contactMapEyebrow: string;
  contactMapTitle: string;
  designsPageEyebrow: string;
  designsPageTitle: string;
  designsPageSubtitle: string;
  headerCta: string;
  footerCtaTitle: string;
  footerCtaText: string;
  footerCtaButton: string;
  footerNote: string;
  translations?: Partial<Record<"ar" | "en", Partial<SiteContent>>>;
};

export type SettingsTranslation = {
  tagline?: string;
  about?: string;
  heroTitle?: string;
  heroTitleAccent?: string;
  heroSubtitle?: string;
  workingHours?: string;
};

export type SiteSettings = {
  brandName: string;
  brandLatin: string;
  establishedYear?: string;
  logo?: string;
  tagline: string;
  about: string;
  heroTitle: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  heroImages: string[];
  phones: string[];
  email: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  workingHours: string;
  stats: Stat[];
  branches: Branch[];
  content?: SiteContent;
  translations?: Partial<Record<"ar" | "en", SettingsTranslation>>;
};

export type Message = {
  id: string;
  name: string;
  phone: string;
  email: string;
  text: string;
  createdAt: string;
  read: boolean;
};

export type AdminMeta = {
  adminPasswordHash?: string;
};

export type Store = {
  settings: SiteSettings;
  categories: Category[];
  designs: Design[];
  messages: Message[];
  meta: AdminMeta;
};

export type DesignInput = {
  title: string;
  slug?: string;
  categoryId: string;
  summary: string;
  description: string;
  cover: string;
  images: DesignImage[];
  year?: string;
  location?: string;
  area?: string;
  client?: string;
  services?: string[];
  featured?: boolean;
  status?: "published" | "draft";
};
