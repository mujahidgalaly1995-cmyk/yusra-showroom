import type { SiteContent, SiteSettings } from "./types";

export const DEFAULT_CONTENT: SiteContent = {
  heroEyebrow: "دیزاینی ناوەوە",
  heroPrimaryCta: "بینینی دیزاینەکان",
  heroSecondaryCta: "ڕاوێژکاری بەخۆڕایی",
  heroFloatTitle: "دیزاینی تایبەت",
  heroFloatText: "لە فکری سەرەتایی بۆ جێبەجێکردن",
  marquee: [
    "دیزاینی ناوەوە",
    "هۆڵی دانیشتن",
    "چێشتخانەی مۆدێرن",
    "ڤێلا و کۆشک",
    "ئۆفیسی کار",
    "ڕاوێژکاری دیزاین",
    "فرنیچەری تایبەت",
  ],
  featuredEyebrow: "پۆرتفۆلیۆی هەڵبژێردراو",
  featuredTitle: "دیزاینە تایبەتەکان",
  featuredText:
    "هەر پڕۆژەیەک چیرۆکێکی خۆی هەیە — لە ڕووناکی و ڕەنگەوە بۆ هەستێکی ئارام لە ناو شوێنەکە.",
  featuredLink: "هەموو دیزاینەکان",
  categoriesEyebrow: "پۆلەکان",
  categoriesTitle: "بەپێی جۆری شوێن بگەڕێ",
  categoriesLink: "بینینی گەلەری",
  branchesEyebrow: "سەردانمان بکە",
  branchesTitle: "لقەکانی ئێمە",
  branchesText: "لە نزیکترین لق سەردانمان بکە و بە چاوی خۆت دیزاینەکان ببینە.",
  branchesLink: "زانیاری پەیوەندی",
  ctaEyebrow: "با پڕۆژەکەت دەست پێبکەین",
  ctaTitle: "خەون بە شوێنێکی تایبەت بە خۆت بگۆڕە.",
  ctaText:
    "لە یەکەم ڕاوێژکارییەوە تا دوایین وردەکاری، تیمەکەمان لەگەڵتدایە. پەیوەندیمان پێوە بکە و ئەمڕۆ دەست پێبکە.",
  ctaButton: "ڕاوێژکاری بەخۆڕایی",
  aboutEyebrow: "دەربارەی MG",
  aboutTitle: "دیزاین لەلای ئێمە واتای",
  aboutTitleAccent: "وردەکاری، ڕووناکی و ئارامی",
  aboutLink: "چیرۆکی ئێمە",
  aboutTag: "دیزاینی سروشتی و مۆدێرن",
  aboutPageTitle: "دیزاین بە مەبەست، نەک بە ڕێکەوت.",
  storyEyebrow: "چیرۆکی ئێمە",
  storyTitle: "شوێنەکان دەگۆڕین بۆ شوێنی ژیان.",
  storyText:
    "ئێمە بە ڕوانگەیەکی ساکار و مۆدێرن کار دەکەین: کەمکردنەوەی ئەوەی پێویست نییە و بەهێزکردنی ئەوەی کە ماوە. ئەنجامەکە شوێنێکی ئارام، بەکارهێنەرپسۆڕ و بەردەوامە.",
  valuesEyebrow: "بەهاکان",
  valuesTitle: "سێ بنەمای کارەکەمان",
  values: [
    {
      title: "وردەکاری لە هەموو شتێک",
      text: "لە هەڵبژاردنی ماددەوە بۆ شوێنی چراکان، هەر وردەکارییەک بە مەبەست هەڵدەبژێردرێت.",
    },
    {
      title: "دیزاینی سروشتی",
      text: "ڕووناکی سروشتی، ڕەنگی سەوز و ماددەی ڕەسەن بناغەی هەر دیزاینێکمانن.",
    },
    {
      title: "جێبەجێکردنی وردبین",
      text: "لە نەخشەسازییەوە تا جێبەجێکردن، هەموو قۆناغەکان بە وردی چاودێری دەکەین.",
    },
  ],
  processEyebrow: "پرۆسە",
  processTitle: "چۆن کار دەکەین",
  processText: "چوار قۆناغی ڕوون، لە یەکەم گفتوگۆوە بۆ دوایین وردەکاری.",
  steps: [
    {
      title: "ڕاوێژکاری",
      text: "گوێدەگرین بۆ پێداویستییەکانت و شوێنەکە دەبینین.",
    },
    {
      title: "دیزاین",
      text: "نەخشە، ڕەنگ و کۆنسێپتێکی تەواو ئامادە دەکەین.",
    },
    {
      title: "جێبەجێکردن",
      text: "لەگەڵ تیمەکانی پسپۆڕ بە وردی جێبەجێی دەکەین.",
    },
    {
      title: "پێداچوونەوە",
      text: "هەموو وردەکارییەک پشکنین دەکەین تا ئەنجامەکە تەواو بێت.",
    },
  ],
  experienceEyebrow: "ئەزموونی ئێمە",
  experienceTitle: "ژمارەکان چیرۆکی ئێمە دەگێڕنەوە.",
  experienceText:
    "ساڵانە چەندین پڕۆژەی جیاواز لە هەولێر، سلێمانی و دهۆک تەواو دەکەین — لە ژوورێکی بچووکەوە بۆ ڤێلایەکی گەورە.",
  aboutCtaEyebrow: "با چیرۆکەکەت بنووسین",
  aboutCtaTitle: "لە فکری سەرەتاییەوە، لەگەڵتداین.",
  aboutCtaText: "پەیوەندیمان پێوە بکە و یەکەم ڕاوێژکاری بەخۆڕایی وەربگرە.",
  aboutCtaButton: "دەستپێبکە",
  contactPageTitle: "با قسە بکەین.",
  contactPageSubtitle:
    "دەربارەی پڕۆژەکەت پرسیارت هەیە؟ پەیوەندیمان پێوە بکە — تیمەکەمان ئامادەیە یارمەتیت بدات.",
  contactFormTitle: "نامەیەکمان بۆ بنێرە",
  contactFormSubtitle: "لە ماوەی ٢٤ کاتژمێری کارکردندا وەڵامت دەدەینەوە.",
  contactBranchesEyebrow: "لقەکان",
  contactBranchesTitle: "لە کوێ بین",
  contactBranchesText: "سەردانی نزیکترین لق بکە — بە خۆڕایی ڕاوێژکاریت پێدەدرێت.",
  contactMapEyebrow: "ناونیشان",
  contactMapTitle: "سەردانی لقی سەرەکی بکە",
  designsPageEyebrow: "پۆرتفۆلیۆ",
  designsPageTitle: "هەموو دیزاینەکان",
  designsPageSubtitle:
    "لە هەر پڕۆژەیەکدا چیرۆکێکی جیاواز دەبینین. بەپێی پۆل بگەڕێ یان ناوێک بنووسە بۆ دۆزینەوەی دیزاینەکەت.",
  headerCta: "پەیوەندی",
  footerCtaTitle: "پڕۆژەیەکت هەیە؟",
  footerCtaText: "لەگەڵ تیمەکەمان قسە بکە و یەکەم ڕاوێژکاری بەخۆڕایی وەربگرە.",
  footerCtaButton: "دەستپێبکە",
  footerNote: "هەموو مافەکان پارێزراون.",
};

export function contentOf(settings: SiteSettings): SiteContent {
  const value = settings.content;
  if (!value) return DEFAULT_CONTENT;
  return {
    ...DEFAULT_CONTENT,
    ...value,
    marquee: value.marquee?.length ? value.marquee : DEFAULT_CONTENT.marquee,
    values: value.values?.length ? value.values : DEFAULT_CONTENT.values,
    steps: value.steps?.length ? value.steps : DEFAULT_CONTENT.steps,
  };
}
