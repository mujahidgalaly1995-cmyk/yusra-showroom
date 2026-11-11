export type Lang = "ckb" | "ar" | "en";

export const LANGS: Lang[] = ["ckb", "ar", "en"];

export function langDir(lang: Lang): "rtl" | "ltr" {
  return lang === "en" ? "ltr" : "rtl";
}

export const LANG_LABELS: Record<Lang, string> = {
  ckb: "کوردی",
  ar: "العربية",
  en: "English",
};

const STRINGS = {
  "nav.home": { ckb: "سەرەتا", ar: "الرئيسية", en: "Home" },
  "nav.designs": { ckb: "دیزاینەکان", ar: "التصاميم", en: "Designs" },
  "nav.about": { ckb: "دەربارەی ئێمە", ar: "من نحن", en: "About" },
  "nav.contact": { ckb: "پەیوەندی", ar: "اتصل بنا", en: "Contact" },
  "header.admin": {
    ckb: "پانێلی بەڕێوەبردن",
    ar: "لوحة التحكم",
    en: "Admin panel",
  },
  "header.menuOpen": { ckb: "کردنەوەی لیستی لا", ar: "فتح القائمة", en: "Open menu" },
  "header.menuClose": { ckb: "داخستنی لیستی لا", ar: "إغلاق القائمة", en: "Close menu" },
  "header.langLabel": { ckb: "گۆڕینی زمان", ar: "تغيير اللغة", en: "Change language" },
  "header.mainNav": {
    ckb: "ناوەڕۆکی سەرەکی",
    ar: "التنقل الرئيسي",
    en: "Main navigation",
  },
  "header.mobileNav": {
    ckb: "لیستی مۆبایل",
    ar: "قائمة الجوال",
    en: "Mobile menu",
  },

  "footer.pages": { ckb: "لاپەڕەکان", ar: "الصفحات", en: "Pages" },
  "footer.allDesigns": {
    ckb: "هەموو دیزاینەکان",
    ar: "كل التصاميم",
    en: "All designs",
  },
  "footer.categories": { ckb: "پۆلەکان", ar: "الفئات", en: "Categories" },
  "footer.admin": { ckb: "بەڕێوەبردن", ar: "الإدارة", en: "Admin" },
  "aria.instagram": { ckb: "ئینستاگرام", ar: "إنستغرام", en: "Instagram" },
  "aria.facebook": { ckb: "فەیسبووک", ar: "فيسبوك", en: "Facebook" },
  "aria.whatsapp": { ckb: "واتساپ", ar: "واتساب", en: "WhatsApp" },
  "aria.email": { ckb: "ئیمەیڵ", ar: "البريد الإلكتروني", en: "Email" },

  "common.designAlt": {
    ckb: "دیزاینی ناوەوەی",
    ar: "تصميم داخلي من",
    en: "Interior design by",
  },
  "page.notFoundTitle": {
    ckb: "ئەم لاپەڕەیە نەدۆزرایەوە",
    ar: "الصفحة غير موجودة",
    en: "Page not found",
  },
  "page.notFoundText": {
    ckb: "بەستەرەکە گۆڕدراوە یان دیزاینەکە لابردراوە. بگەڕێوە بۆ پۆرتفۆلیۆ.",
    ar: "ربما تغيّر الرابط أو أُزيل التصميم. عُد إلى معرض الأعمال.",
    en: "The link may have changed or the design may have been removed. Return to our portfolio.",
  },
  "form.errEmail": {
    ckb: "تکایە ناونیشانی ئیمەیڵێکی دروست بنووسە.",
    ar: "يرجى إدخال عنوان بريد إلكتروني صحيح.",
    en: "Please enter a valid email address.",
  },
  "form.errMessageShort": {
    ckb: "تکایە نامەیەک بنووسە کە لانیکەم ١٠ پیت بێت.",
    ar: "يرجى كتابة رسالة لا تقل عن ١٠ أحرف.",
    en: "Please write a message of at least 10 characters.",
  },
  "common.designWord": { ckb: "دیزاین", ar: "تصميم", en: "design" },
  "common.designsWord": { ckb: "دیزاین", ar: "تصميم", en: "designs" },
  "common.featuredWord": {
    ckb: "دیزاینی تایبەت",
    ar: "مميز",
    en: "Featured",
  },
  "common.imagesWord": { ckb: "وێنە", ar: "صورة", en: "photos" },
  "branch.openNow": {
    ckb: "سەردان کراوە",
    ar: "مفتوح للزيارة",
    en: "Open for visits",
  },
  "branch.mapLink": {
    ckb: "ناونیشان لە نەخشە",
    ar: "العنوان على الخريطة",
    en: "Address on map",
  },
  "branch.map": { ckb: "نەخشە", ar: "الخريطة", en: "Map" },

  "about.eyebrow": { ckb: "دەربارەی ئێمە", ar: "من نحن", en: "About us" },
  "about.viewDesigns": {
    ckb: "بینینی دیزاینەکان",
    ar: "عرض التصاميم",
    en: "View designs",
  },
  "about.visitUs": { ckb: "سەردانمان بکە", ar: "قم بزيارتنا", en: "Visit us" },
  "about.branches": { ckb: "لقەکان", ar: "الفروع", en: "Branches" },
  "about.mapContact": {
    ckb: "نەخشە و پەیوەندی",
    ar: "الخريطة والاتصال",
    en: "Map & contact",
  },

  "contact.eyebrow": { ckb: "پەیوەندی", ar: "اتصل بنا", en: "Contact" },
  "contact.phone": { ckb: "ژمارەی مۆبایل", ar: "رقم الجوال", en: "Phone" },
  "contact.email": { ckb: "ئیمەیڵ", ar: "البريد الإلكتروني", en: "Email" },
  "contact.whatsappText": {
    ckb: "گفتوگۆی خێرا لەگەڵ تیمەکەمان",
    ar: "محادثة سريعة مع فريقنا",
    en: "Quick chat with our team",
  },
  "contact.hours": {
    ckb: "کاتژمێری کارکردن",
    ar: "ساعات العمل",
    en: "Working hours",
  },
  "contact.instagramText": {
    ckb: "نوێترین دیزاینەکان لە ئینستاگرام ببینە",
    ar: "شاهد أحدث التصاميم على إنستغرام",
    en: "See our latest designs on Instagram",
  },
  "contact.officialBranch": {
    ckb: "لقی فەرمی",
    ar: "الفرع الرئيسي",
    en: "Main branch",
  },
  "contact.viewMap": { ckb: "بینینی نەخشە", ar: "عرض الخريطة", en: "View map" },
  "contact.openInMaps": {
    ckb: "کردنەوە لە Google Maps",
    ar: "افتح في خرائط Google",
    en: "Open in Google Maps",
  },

  "gallery.all": { ckb: "هەموو", ar: "الكل", en: "All" },
  "gallery.openImage": {
    ckb: "کردنەوەی وێنەی {{n}} بە قەبارەی گەورە",
    ar: "فتح الصورة {{n}} بالحجم الكامل",
    en: "Open image {{n}} full size",
  },
  "gallery.lightboxLabel": {
    ckb: "گەلەری وێنەکانی {{title}}",
    ar: "معرض صور {{title}}",
    en: "{{title}} image gallery",
  },
  "gallery.closeGallery": {
    ckb: "داخستنی گەلەری",
    ar: "إغلاق المعرض",
    en: "Close gallery",
  },
  "gallery.close": { ckb: "داخستن", ar: "إغلاق", en: "Close" },
  "gallery.prevImage": {
    ckb: "وێنەی پێشوو",
    ar: "الصورة السابقة",
    en: "Previous image",
  },
  "gallery.nextImage": {
    ckb: "وێنەی داهاتوو",
    ar: "الصورة التالية",
    en: "Next image",
  },
  "gallery.viewImage": {
    ckb: "بینینی وێنەی {{n}}",
    ar: "عرض الصورة {{n}}",
    en: "View image {{n}}",
  },
  "gallery.imageAlt": {
    ckb: "وێنەی {{n}}",
    ar: "صورة {{n}}",
    en: "Image {{n}}",
  },
  "gallery.counter": {
    ckb: "{{i}} لە {{n}}",
    ar: "{{i}} من {{n}}",
    en: "{{i}} of {{n}}",
  },
  "gallery.groupLabel": {
    ckb: "پۆلێنکردنی دیزاینەکان",
    ar: "تصفية التصاميم",
    en: "Filter designs",
  },
  "gallery.searchLabel": {
    ckb: "گەڕان بەدوای دیزاین",
    ar: "البحث عن تصميم",
    en: "Search designs",
  },
  "gallery.searchPlaceholder": {
    ckb: "گەڕان بەدوای دیزاین...",
    ar: "ابحث عن تصميم...",
    en: "Search designs...",
  },
  "gallery.forQuery": { ckb: "بۆ «{{q}}»", ar: "لـ «{{q}}»", en: "for “{{q}}”" },
  "gallery.emptyTitle": {
    ckb: "هیچ دیزاینێک نەدۆزرایەوە",
    ar: "لم يتم العثور على تصاميم",
    en: "No designs found",
  },
  "gallery.emptyText": {
    ckb: "وشەی گەڕانەکەت بگۆڕە یان پۆلێکی دیکە هەڵبژێرە.",
    ar: "غيّر كلمة البحث أو اختر فئة أخرى.",
    en: "Try a different search term or category.",
  },

  "detail.aboutProject": {
    ckb: "دەربارەی پڕۆژە",
    ar: "عن المشروع",
    en: "About the project",
  },
  "detail.projectInfo": {
    ckb: "زانیاری پڕۆژە",
    ar: "معلومات المشروع",
    en: "Project info",
  },
  "detail.category": { ckb: "پۆل", ar: "الفئة", en: "Category" },
  "detail.year": { ckb: "ساڵ", ar: "السنة", en: "Year" },
  "detail.location": { ckb: "شوێن", ar: "الموقع", en: "Location" },
  "detail.area": { ckb: "ڕووبەر", ar: "المساحة", en: "Area" },
  "detail.client": { ckb: "کڕیار", ar: "العميل", en: "Client" },
  "detail.images": { ckb: "وێنەکان", ar: "الصور", en: "Images" },
  "detail.services": { ckb: "خزمەتگوزارییەکان", ar: "الخدمات", en: "Services" },
  "detail.galleryTitle": {
    ckb: "وێنەکانی دیزاین",
    ar: "صور التصميم",
    en: "Design images",
  },
  "detail.galleryHint": {
    ckb: "{{n}} وێنە — بۆ بینینی قەبارەی تەواو کلیک بکە",
    ar: "{{n}} صورة — انقر لعرض الحجم الكامل",
    en: "{{n}} images — click to view full size",
  },
  "detail.relatedEyebrow": {
    ckb: "دیزاینی زیاتر",
    ar: "تصاميم أخرى",
    en: "More designs",
  },
  "detail.relatedTitle": {
    ckb: "لەوانەیە ئەمەشت بەدڵت بێت",
    ar: "قد يعجبك أيضًا",
    en: "You may also like",
  },
  "detail.allDesigns": {
    ckb: "هەموو دیزاینەکان",
    ar: "كل التصاميم",
    en: "All designs",
  },
  "detail.back": {
    ckb: "گەڕانەوە بۆ دیزاینەکان",
    ar: "العودة إلى التصاميم",
    en: "Back to designs",
  },
  "detail.ctaEyebrow": {
    ckb: "پڕۆژەیەکی هاوشێوە دەتەوێت؟",
    ar: "هل تريد مشروعًا مشابهًا؟",
    en: "Want a similar project?",
  },
  "detail.ctaTitle": {
    ckb: "ئەم دیزاینە بەدڵت بوو؟ با بۆ تۆیش دروستی بکەین.",
    ar: "أعجبك هذا التصميم؟ دعنا نصنع لك واحدًا.",
    en: "Like this design? Let us create one for you.",
  },
  "detail.ctaText": {
    ckb: "وردەکارییەکانی شوێنەکەت بۆمان بنێرە — تیمەکەمان دەتوانێت دیزاینێکی تایبەت بە خۆت بۆ دروست بکات.",
    ar: "أرسل لنا تفاصيل مساحتك — يمكن لفريقنا تصميم تصميم خاص بك.",
    en: "Send us the details of your space — our team can create a design just for you.",
  },
  "detail.ctaButton": {
    ckb: "پەیوەندی بکە",
    ar: "تواصل معنا",
    en: "Get in touch",
  },
  "detail.notFoundTitle": {
    ckb: "دیزاین نەدۆزرایەوە",
    ar: "لم يتم العثور على التصميم",
    en: "Design not found",
  },
  "detail.notFoundText": {
    ckb: "لەوانەیە دیزاینەکە لابرابێت یان ناونیشانەکە هەڵە بێت.",
    ar: "ربما تم حذف التصميم أو أن الرابط غير صحيح.",
    en: "The design may have been removed or the link is incorrect.",
  },

  "form.name": { ckb: "ناو", ar: "الاسم", en: "Name" },
  "form.namePlaceholder": {
    ckb: "ناوی تەواوت",
    ar: "اسمك الكامل",
    en: "Your full name",
  },
  "form.phone": { ckb: "ژمارەی مۆبایل", ar: "رقم الجوال", en: "Phone" },
  "form.emailOptional": {
    ckb: "ئیمەیڵ (ئارەزوومەندانە)",
    ar: "البريد الإلكتروني (اختياري)",
    en: "Email (optional)",
  },
  "form.message": { ckb: "نامەکەت", ar: "رسالتك", en: "Your message" },
  "form.messagePlaceholder": {
    ckb: "باسی پڕۆژەکەت بکە: جۆری شوێن، قەبارە و ئەو شتانەی کە دەتەوێت...",
    ar: "تحدث عن مشروعك: نوع المكان، المساحة وما تريده...",
    en: "Tell us about your project: type of space, size, and what you want...",
  },
  "form.hint": {
    ckb: "کەمترین ١٠ پیت.",
    ar: "١٠ أحرف كحد أدنى.",
    en: "Minimum 10 characters.",
  },
  "form.note": {
    ckb: "بە ناردنی نامە، ڕەزامەندی دەدەیت کە پەیوەندیت پێوە بکەین دەربارەی داواکارییەکەت.",
    ar: "بإرسالك الرسالة، فأنت توافق على التواصل معك بخصوص طلبك.",
    en: "By sending this message, you agree to be contacted about your request.",
  },
  "form.submit": { ckb: "ناردنی نامە", ar: "إرسال الرسالة", en: "Send message" },
  "form.sending": { ckb: "دەنێردرێت...", ar: "جارٍ الإرسال...", en: "Sending..." },
  "form.success": {
    ckb: "زۆر سوپاس! نامەکەت گەیشت و بە زووترین کات پەیوەندیت پێوە دەکەین.",
    ar: "شكرًا لك! وصلت رسالتك وسنتواصل معك في أقرب وقت.",
    en: "Thank you! Your message was received and we will contact you soon.",
  },
  "form.successViaWhatsApp": {
    ckb: "نامەکەت ئامادەکرا — پەنجەرەی واتساپ کرایەوە، تکایە لەوێ بینێرە.",
    ar: "تم تجهيز رسالتك — فُتحت نافذة واتساب، الرجاء الإرسال من هناك.",
    en: "Your message is ready — WhatsApp opened, please send it there.",
  },
  "form.errName": {
    ckb: "تکایە ناوی خۆت بنووسە.",
    ar: "الرجاء كتابة اسمك.",
    en: "Please enter your name.",
  },
  "form.errPhone": {
    ckb: "تکایە ژمارەیەکی تەلەفۆنی دروست بنووسە.",
    ar: "الرجاء كتابة رقم هاتف صحيح.",
    en: "Please enter a valid phone number.",
  },
  "form.errMessage": {
    ckb: "تکایە نامەکەت بنووسە.",
    ar: "الرجاء كتابة رسالتك.",
    en: "Please write your message.",
  },
  "form.errSend": {
    ckb: "ناردنی نامە سەرکەوتوو نەبوو.",
    ar: "فشل إرسال الرسالة.",
    en: "Message sending failed.",
  },
  "form.errGeneric": {
    ckb: "هەڵەیەک ڕوویدا، تکایە دووبارە هەوڵ بدە.",
    ar: "حدث خطأ ما، حاول مرة أخرى.",
    en: "Something went wrong, please try again.",
  },
  "form.mailSubject": {
    ckb: "نامە لە وێبسایت",
    ar: "رسالة من الموقع",
    en: "Message from website",
  },

  "float.whatsapp": {
    ckb: "گفتوگۆ لە واتساپ",
    ar: "محادثة واتساب",
    en: "Chat on WhatsApp",
  },
  "float.whatsappText": {
    ckb: "سڵاو، دەمەوێت دەربارەی دیزاینەکان زانیاری بپرسم.",
    ar: "مرحبًا، أرغب بمعرفة المزيد عن التصاميم.",
    en: "Hello, I would like to know more about your designs.",
  },
  "a11y.skip": {
    ckb: "بازدان بۆ ناوەڕۆکی سەرەکی",
    ar: "الانتقال إلى المحتوى الرئيسي",
    en: "Skip to main content",
  },
} as const;

export type StringKey = keyof typeof STRINGS;

export function translateStatic(key: StringKey, lang: Lang): string {
  return STRINGS[key][lang] || STRINGS[key].ckb;
}

export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) =>
    String(vars[name] ?? ""),
  );
}
