import type { Locale } from '@vidload/shared';

export type ToolKey =
  | 'home'
  | 'instagram-reels'
  | 'instagram-video'
  | 'facebook-video'
  | 'snapchat-video'
  | 'youtube-guide';

export const TOOL_KEYS: Exclude<ToolKey, 'home'>[] = [
  'instagram-reels',
  'instagram-video',
  'facebook-video',
  'snapchat-video',
  'youtube-guide',
];

export const TOOL_SLUGS: Record<Exclude<ToolKey, 'home'>, Record<Locale, string>> = {
  'instagram-reels': {
    en: 'instagram-reels-downloader',
    hi: 'instagram-reels-downloader',
    es: 'descargar-reels-instagram',
    'pt-BR': 'baixar-reels-instagram',
    id: 'download-reels-instagram',
    ar: 'instagram-reels-downloader',
    fr: 'telecharger-reels-instagram',
    de: 'instagram-reels-herunterladen',
    tr: 'instagram-reels-indir',
    ru: 'skachat-rils-instagram',
    bn: 'instagram-reels-downloader',
    ur: 'instagram-reels-downloader',
    vi: 'tai-reels-instagram',
    th: 'instagram-reels-downloader',
    ja: 'instagram-reels-save',
  },
  'instagram-video': {
    en: 'instagram-video-downloader',
    hi: 'instagram-video-downloader',
    es: 'descargar-videos-instagram',
    'pt-BR': 'baixar-videos-instagram',
    id: 'download-video-instagram',
    ar: 'instagram-video-downloader',
    fr: 'telecharger-video-instagram',
    de: 'instagram-video-herunterladen',
    tr: 'instagram-video-indir',
    ru: 'skachat-video-instagram',
    bn: 'instagram-video-downloader',
    ur: 'instagram-video-downloader',
    vi: 'tai-video-instagram',
    th: 'instagram-video-downloader',
    ja: 'instagram-video-save',
  },
  'facebook-video': {
    en: 'facebook-video-downloader',
    hi: 'facebook-video-downloader',
    es: 'descargar-videos-facebook',
    'pt-BR': 'baixar-videos-facebook',
    id: 'download-video-facebook',
    ar: 'facebook-video-downloader',
    fr: 'telecharger-video-facebook',
    de: 'facebook-video-herunterladen',
    tr: 'facebook-video-indir',
    ru: 'skachat-video-facebook',
    bn: 'facebook-video-downloader',
    ur: 'facebook-video-downloader',
    vi: 'tai-video-facebook',
    th: 'facebook-video-downloader',
    ja: 'facebook-video-save',
  },
  'snapchat-video': {
    en: 'snapchat-video-downloader',
    hi: 'snapchat-video-downloader',
    es: 'descargar-videos-snapchat',
    'pt-BR': 'baixar-videos-snapchat',
    id: 'download-video-snapchat',
    ar: 'snapchat-video-downloader',
    fr: 'telecharger-video-snapchat',
    de: 'snapchat-video-herunterladen',
    tr: 'snapchat-video-indir',
    ru: 'skachat-video-snapchat',
    bn: 'snapchat-video-downloader',
    ur: 'snapchat-video-downloader',
    vi: 'tai-video-snapchat',
    th: 'snapchat-video-downloader',
    ja: 'snapchat-video-save',
  },
  'youtube-guide': {
    en: 'youtube-creator-download-guide',
    hi: 'youtube-creator-download-guide',
    es: 'guia-descargar-tus-videos-youtube',
    'pt-BR': 'guia-baixar-seus-videos-youtube',
    id: 'panduan-download-video-youtube-sendiri',
    ar: 'youtube-creator-download-guide',
    fr: 'guide-telecharger-vos-videos-youtube',
    de: 'youtube-eigene-videos-herunterladen',
    tr: 'youtube-kendi-videolarini-indir',
    ru: 'youtube-skachat-svoi-video',
    bn: 'youtube-creator-download-guide',
    ur: 'youtube-creator-download-guide',
    vi: 'huong-dan-tai-video-youtube-cua-ban',
    th: 'youtube-creator-download-guide',
    ja: 'youtube-creator-download-guide',
  },
};

export interface LocaleStrings {
  htmlLang: string;
  dir: 'ltr' | 'rtl';
  banner: string;
  bannerSub: string;
  privacyChip: string;
  navHome: string;
  navIgReels: string;
  navIgVideo: string;
  navFbVideo: string;
  navSnapVideo: string;
  navYtGuide: string;
  eyebrow: string;
  heroLine1: string;
  heroAccent: string;
  heroCopy: string;
  underTool: string;
  waitingLabel: string;
  urlLabel: string;
  urlPlaceholder: string;
  pasteBtn: string;
  clearLabel: string;
  preferredLabel: string;
  qualityBest: string;
  modeAuto: string;
  modeAudio: string;
  optionsHint: string;
  permissionLabel: string;
  checkBtn: string;
  checkingBtn: string;
  sampleLead: string;
  sampleBtn: string;
  loadingMsg: string;
  errorPrefix: string;
  expiresPrefix: string;
  expiredMsg: string;
  downloadBtn: string;
  checkAnotherBtn: string;
  stepsEyebrow: string;
  stepsTitle: string;
  step1Title: string;
  step1Body: string;
  step2Title: string;
  step2Body: string;
  step3Title: string;
  step3Body: string;
  capEyebrow: string;
  capTitle: string;
  capBody: string;
  faqEyebrow: string;
  faqTitle: string;
  faq1Q: string;
  faq1A: string;
  faq2Q: string;
  faq2A: string;
  faq3Q: string;
  faq3A: string;
  faq4Q: string;
  faq4A: string;
  footerTagline: string;
  footerNote: string;
  metaTitle: string;
  metaDesc: string;
  toolTitles: Record<Exclude<ToolKey, 'home'>, { h1: string; sub: string; metaTitle: string; metaDesc: string }>;
}

const EN_STRINGS: LocaleStrings = {
  htmlLang: 'en',
  dir: 'ltr',
  banner: 'V5.0 GLOBAL RELEASE · LOCAL MVP',
  bannerSub: 'Self-hosted engine · Live social verification pending',
  privacyChip: 'No social passwords',
  navHome: 'Home',
  navIgReels: 'IG Reels',
  navIgVideo: 'IG Video',
  navFbVideo: 'Facebook',
  navSnapVideo: 'Snapchat',
  navYtGuide: 'YouTube Guide',
  eyebrow: 'YOUR MEDIA, MADE SIMPLE',
  heroLine1: 'Paste. Download.',
  heroAccent: 'Enjoy.',
  heroCopy: 'A simpler home for the media you’re allowed to save. Built with a self-hosted engine, real previews, and clear boundaries.',
  underTool: 'Clear permissions. Real previews. No confusing fake download buttons.',
  waitingLabel: 'Waiting for a link',
  urlLabel: 'Media URL',
  urlPlaceholder: 'Paste an authorized Instagram, Facebook, Snapchat, or sample link',
  pasteBtn: 'Paste',
  clearLabel: 'Clear URL',
  preferredLabel: 'Preferred:',
  qualityBest: 'Original / Best',
  modeAuto: 'Video + Audio',
  modeAudio: 'Audio only',
  optionsHint: 'Only actually available formats are returned.',
  permissionLabel: 'I have permission to save this media.',
  checkBtn: 'Check media',
  checkingBtn: 'Checking media…',
  sampleLead: 'Verify the full preview & download flow with our original clip.',
  sampleBtn: 'Use VIDLOAD sample',
  loadingMsg: 'Checking permission, resolving media, and preparing preview…',
  errorPrefix: 'Unable to resolve link:',
  expiresPrefix: 'Link expires in',
  expiredMsg: 'Link expired. Check media again for a new link.',
  downloadBtn: 'Download',
  checkAnotherBtn: 'Check another link',
  stepsEyebrow: 'A LITTLE LESS FRICTION',
  stepsTitle: 'From link to file, in three steps.',
  step1Title: 'Bring your link',
  step1Body: 'Paste a media URL. We detect the platform and validate the link format before calling any engine.',
  step2Title: 'Preview what’s available',
  step2Body: 'Permissions come first. Real native video/image previews appear when the engine resolves eligible media.',
  step3Title: 'Save your media',
  step3Body: 'Choose an actually available format. Downloads stream through short-lived signed grants with safe filenames.',
  capEyebrow: 'BUILT ON CLEAR BOUNDARIES',
  capTitle: 'Useful tools. Honest capabilities.',
  capBody: 'We mark each platform truthfully based on real authorized tests. Upstream support does not mean live verification is complete.',
  faqEyebrow: 'COMMON QUESTIONS',
  faqTitle: 'How VIDLOAD works',
  faq1Q: 'Do I need to enter my Instagram, Facebook, or Snapchat password?',
  faq1A: 'Never. VIDLOAD does not ask for social passwords and does not bypass private-account restrictions.',
  faq2Q: 'Does VIDLOAD store my downloaded videos permanently?',
  faq2A: 'No. Download grants expire automatically after 90 seconds (60 seconds for the local sample) and media is streamed rather than archived.',
  faq3Q: 'Why do some social links fail to resolve?',
  faq3A: 'Private posts, expired stories, region-locked items, copyright-restricted audio, or platform anti-bot limits can legitimately prevent resolution.',
  faq4Q: 'How do I download my own YouTube videos?',
  faq4A: 'Use YouTube Studio or Google Takeout directly. See our official YouTube creator download guide for step-by-step instructions.',
  footerTagline: 'Thoughtful, transparent utilities for media you are permitted to save.',
  footerNote: 'No ads, trackers, or fake download buttons enabled',
  metaTitle: 'VIDLOAD — Authorized media utilities | Global V5.0 build',
  metaDesc: 'Check, preview, and download permitted media with real previews, no social passwords, and transparent platform boundaries.',
  toolTitles: {
    'instagram-reels': {
      h1: 'Instagram Reels Downloader',
      sub: 'Paste an authorized Instagram Reel URL to validate, preview, and save available MP4 formats with no login required.',
      metaTitle: 'Instagram Reels Downloader — Real Previews | VIDLOAD',
      metaDesc: 'Check and preview authorized Instagram Reels online with native HTML5 video preview and short-lived safe downloads.',
    },
    'instagram-video': {
      h1: 'Instagram Video & Photo Downloader',
      sub: 'Paste an authorized Instagram video, photo, or carousel post link to preview each eligible item and save it cleanly.',
      metaTitle: 'Instagram Video, Photo & Carousel Downloader | VIDLOAD',
      metaDesc: 'Preview and save permitted Instagram videos, photos, and multi-item carousel posts without social login.',
    },
    'facebook-video': {
      h1: 'Facebook Video & Reels Downloader',
      sub: 'Paste a permitted Facebook video, Reel, or fb.watch link to check available formats and preview before saving.',
      metaTitle: 'Facebook Video & Reels Downloader Online | VIDLOAD',
      metaDesc: 'Check and save authorized Facebook videos and Reels with transparent availability status and no login.',
    },
    'snapchat-video': {
      h1: 'Snapchat Spotlight & Story Downloader',
      sub: 'Paste a permitted Snapchat Spotlight or public Story link. For personal Memories, use official Snapchat My Data export.',
      metaTitle: 'Snapchat Spotlight & Video Downloader | VIDLOAD',
      metaDesc: 'Preview and check authorized Snapchat Spotlight and public Story links, plus official My Data Memories export guidance.',
    },
    'youtube-guide': {
      h1: 'Download Your Own YouTube Videos',
      sub: 'Official step-by-step guidance using YouTube Studio and Google Takeout. The YouTube Data API does not grant unrestricted third-party downloads.',
      metaTitle: 'Official YouTube Creator Download Guide | VIDLOAD',
      metaDesc: 'Learn how creators safely export their own YouTube uploads using YouTube Studio or Google Takeout.',
    },
  },
};

function makeStrings(
  htmlLang: string,
  dir: 'ltr' | 'rtl',
  overrides: Omit<Partial<LocaleStrings>, 'toolTitles'> & {
    toolTitles?: Partial<Record<Exclude<ToolKey, 'home'>, { h1: string; sub: string; metaTitle: string; metaDesc: string }>>;
  },
): LocaleStrings {
  return {
    ...EN_STRINGS,
    ...overrides,
    htmlLang,
    dir,
    toolTitles: {
      ...EN_STRINGS.toolTitles,
      ...(overrides.toolTitles ?? {}),
    },
  };
}

export const TRANSLATIONS: Record<Locale, LocaleStrings> = {
  en: EN_STRINGS,
  hi: makeStrings('hi', 'ltr', {
    privacyChip: 'पासवर्ड की ज़रूरत नहीं',
    navHome: 'होम',
    navIgReels: 'IG रील्स',
    navIgVideo: 'IG वीडियो',
    navFbVideo: 'फेसबुक',
    navSnapVideo: 'स्नैपचैट',
    navYtGuide: 'YouTube गाइड',
    heroLine1: 'पेस्ट करें. डाउनलोड करें.',
    heroAccent: 'आनंद लें.',
    heroCopy: 'जिस मीडिया को सेव करने की अनुमति आपके पास है, उसे सरलता से प्रीव्यू और डाउनलोड करें।',
    urlPlaceholder: 'इंस्टाग्राम, फेसबुक, स्नैपचैट या सैंपल लिंक पेस्ट करें',
    pasteBtn: 'पेस्ट',
    clearLabel: 'लिंक हटाएँ',
    permissionLabel: 'मुझे यह मीडिया सेव करने की अनुमति है।',
    checkBtn: 'मीडिया जाँचें',
    checkingBtn: 'जाँच हो रही है…',
    sampleBtn: 'VIDLOAD सैंपल आज़माएँ',
    downloadBtn: 'डाउनलोड',
    checkAnotherBtn: 'दूसरा लिंक जाँचें',
    faqTitle: 'VIDLOAD कैसे काम करता है',
    metaTitle: 'VIDLOAD — अधिकृत वीडियो और मीडिया डाउनलोडर',
    metaDesc: 'बिना लॉगिन, बिना पासवर्ड, वास्तविक प्रीव्यू के साथ अधिकृत मीडिया जाँचें और डाउनलोड करें।',
    toolTitles: {
      'instagram-reels': { h1: 'इंस्टाग्राम रील्स डाउनलोडर', sub: 'अधिकृत इंस्टाग्राम रील लिंक पेस्ट करें, प्रीव्यू देखें और उपलब्ध MP4 सेव करें।', metaTitle: 'इंस्टाग्राम रील्स डाउनलोडर — VIDLOAD', metaDesc: 'बिना लॉगिन अधिकृत इंस्टाग्राम रील्स जाँचें और डाउनलोड करें।' },
      'instagram-video': { h1: 'इंस्टाग्राम वीडियो व फ़ोटो डाउनलोडर', sub: 'अधिकृत वीडियो, फ़ोटो और कैरोसेल पोस्ट प्रीव्यू व सेव करें।', metaTitle: 'इंस्टाग्राम वीडियो डाउनलोडर — VIDLOAD', metaDesc: 'अधिकृत इंस्टाग्राम वीडियो व फ़ोटो ऑनलाइन डाउनलोड करें।' },
      'facebook-video': { h1: 'फेसबुक वीडियो व रील्स डाउनलोडर', sub: 'अधिकृत फेसबुक वीडियो, रील या fb.watch लिंक पेस्ट करें।', metaTitle: 'फेसबुक वीडियो डाउनलोडर — VIDLOAD', metaDesc: 'अधिकृत फेसबुक वीडियो और रील्स प्रीव्यू व सेव करें।' },
      'snapchat-video': { h1: 'स्नैपचैट स्पॉटलाइट वीडियो डाउनलोडर', sub: 'अधिकृत स्नैपचैट स्पॉटलाइट या पब्लिक स्टोरी लिंक पेस्ट करें।', metaTitle: 'स्नैपचैट वीडियो डाउनलोडर — VIDLOAD', metaDesc: 'स्नैपचैट स्पॉटलाइट और आधिकारिक My Data एक्सपोर्ट गाइड।' },
    },
  }),
  es: makeStrings('es', 'ltr', {
    privacyChip: 'Sin contraseñas',
    navHome: 'Inicio',
    navIgReels: 'IG Reels',
    navIgVideo: 'Video IG',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'Guía YouTube',
    heroLine1: 'Pega. Descarga.',
    heroAccent: 'Disfruta.',
    heroCopy: 'Un lugar más simple para el contenido multimedia que tienes permiso para guardar. Vista previa real y límites claros.',
    urlPlaceholder: 'Pega un enlace autorizado de Instagram, Facebook, Snapchat o muestra',
    pasteBtn: 'Pegar',
    clearLabel: 'Borrar URL',
    permissionLabel: 'Tengo permiso para guardar este archivo.',
    checkBtn: 'Comprobar',
    checkingBtn: 'Comprobando…',
    sampleBtn: 'Usar muestra VIDLOAD',
    downloadBtn: 'Descargar',
    checkAnotherBtn: 'Probar otro enlace',
    faqTitle: 'Cómo funciona VIDLOAD',
    metaTitle: 'VIDLOAD — Descargador de medios autorizado',
    metaDesc: 'Comprueba, previsualiza y descarga videos autorizados sin contraseñas ni botones falsos.',
    toolTitles: {
      'instagram-reels': { h1: 'Descargar Reels de Instagram', sub: 'Pega un enlace autorizado de Reel para previsualizar y guardar formatos MP4 disponibles.', metaTitle: 'Descargar Reels de Instagram — VIDLOAD', metaDesc: 'Previsualiza y descarga Reels autorizados de Instagram sin iniciar sesión.' },
      'instagram-video': { h1: 'Descargar Videos y Fotos de Instagram', sub: 'Pega un enlace autorizado de video, foto o carrusel de Instagram.', metaTitle: 'Descargar Videos de Instagram — VIDLOAD', metaDesc: 'Descarga videos y fotos autorizadas de Instagram online.' },
      'facebook-video': { h1: 'Descargar Videos y Reels de Facebook', sub: 'Pega un enlace autorizado de Facebook o fb.watch para comprobar formatos.', metaTitle: 'Descargar Videos de Facebook — VIDLOAD', metaDesc: 'Descarga videos y Reels autorizados de Facebook online.' },
      'snapchat-video': { h1: 'Descargar Videos de Snapchat Spotlight', sub: 'Pega un enlace autorizado de Spotlight o Historia pública.', metaTitle: 'Descargar Videos de Snapchat — VIDLOAD', metaDesc: 'Comprueba enlaces públicos autorizados de Snapchat Spotlight.' },
    },
  }),
  'pt-BR': makeStrings('pt-BR', 'ltr', {
    privacyChip: 'Sem senhas sociais',
    navHome: 'Início',
    navIgReels: 'IG Reels',
    navIgVideo: 'Vídeo IG',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'Guia YouTube',
    heroLine1: 'Cole. Baixe.',
    heroAccent: 'Aproveite.',
    heroCopy: 'Uma forma simples de visualizar e salvar mídias que você tem permissão para baixar.',
    urlPlaceholder: 'Cole um link autorizado do Instagram, Facebook, Snapchat ou amostra',
    pasteBtn: 'Colar',
    clearLabel: 'Limpar URL',
    permissionLabel: 'Tenho permissão para salvar esta mídia.',
    checkBtn: 'Verificar mídia',
    checkingBtn: 'Verificando…',
    sampleBtn: 'Usar amostra VIDLOAD',
    downloadBtn: 'Baixar',
    checkAnotherBtn: 'Verificar outro link',
    faqTitle: 'Como o VIDLOAD funciona',
    metaTitle: 'VIDLOAD — Utilitário autorizado de mídia',
    metaDesc: 'Verifique, visualize e baixe mídias autorizadas com transparência e sem login.',
    toolTitles: {
      'instagram-reels': { h1: 'Baixar Reels do Instagram', sub: 'Cole um link autorizado de Reel para pré-visualizar e baixar em MP4.', metaTitle: 'Baixar Reels do Instagram — VIDLOAD', metaDesc: 'Baixe Reels autorizados do Instagram online sem login.' },
      'instagram-video': { h1: 'Baixar Vídeos e Fotos do Instagram', sub: 'Cole um link autorizado de vídeo, foto ou carrossel do Instagram.', metaTitle: 'Baixar Vídeos do Instagram — VIDLOAD', metaDesc: 'Visualize e salve vídeos e fotos autorizados do Instagram.' },
      'facebook-video': { h1: 'Baixar Vídeos e Reels do Facebook', sub: 'Cole um link autorizado do Facebook ou fb.watch.', metaTitle: 'Baixar Vídeos do Facebook — VIDLOAD', metaDesc: 'Baixe vídeos e Reels autorizados do Facebook.' },
      'snapchat-video': { h1: 'Baixar Vídeos do Snapchat Spotlight', sub: 'Cole um link público autorizado de Spotlight.', metaTitle: 'Baixar Vídeos do Snapchat — VIDLOAD', metaDesc: 'Baixe vídeos autorizados do Snapchat Spotlight.' },
    },
  }),
  id: makeStrings('id', 'ltr', {
    privacyChip: 'Tanpa kata sandi',
    navHome: 'Beranda',
    navIgReels: 'IG Reels',
    navIgVideo: 'Video IG',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'Panduan YouTube',
    heroLine1: 'Tempel. Unduh.',
    heroAccent: 'Nikmati.',
    heroCopy: 'Cara lebih sederhana untuk pratinjau dan menyimpan media yang boleh Anda unduh.',
    urlPlaceholder: 'Tempel tautan Instagram, Facebook, Snapchat, atau sampel',
    pasteBtn: 'Tempel',
    clearLabel: 'Hapus URL',
    permissionLabel: 'Saya memiliki izin untuk menyimpan media ini.',
    checkBtn: 'Periksa media',
    checkingBtn: 'Memeriksa…',
    sampleBtn: 'Gunakan sampel VIDLOAD',
    downloadBtn: 'Unduh',
    checkAnotherBtn: 'Periksa tautan lain',
    faqTitle: 'Cara kerja VIDLOAD',
    metaTitle: 'VIDLOAD — Pengunduh media resmi & transparan',
    metaDesc: 'Periksa, pratinjau, dan unduh media berizin tanpa login atau tombol palsu.',
    toolTitles: {
      'instagram-reels': { h1: 'Download Reels Instagram', sub: 'Tempel tautan Reel Instagram yang diizinkan untuk pratinjau dan unduh MP4.', metaTitle: 'Download Reels Instagram — VIDLOAD', metaDesc: 'Download Reels Instagram berizin tanpa login.' },
      'instagram-video': { h1: 'Download Video & Foto Instagram', sub: 'Tempel tautan video, foto, atau carousel Instagram.', metaTitle: 'Download Video Instagram — VIDLOAD', metaDesc: 'Download video & foto Instagram berizin.' },
      'facebook-video': { h1: 'Download Video & Reels Facebook', sub: 'Tempel tautan video Facebook atau fb.watch.', metaTitle: 'Download Video Facebook — VIDLOAD', metaDesc: 'Download video & Reels Facebook berizin.' },
      'snapchat-video': { h1: 'Download Video Snapchat Spotlight', sub: 'Tempel tautan Spotlight atau Story publik.', metaTitle: 'Download Video Snapchat — VIDLOAD', metaDesc: 'Download video Snapchat Spotlight berizin.' },
    },
  }),
  ar: makeStrings('ar', 'rtl', {
    privacyChip: 'بدون كلمات مرور',
    navHome: 'الرئيسية',
    navIgReels: 'ريلز إنستقرام',
    navIgVideo: 'فيديو إنستقرام',
    navFbVideo: 'فيسبوك',
    navSnapVideo: 'سناب شات',
    navYtGuide: 'دليل يوتيوب',
    heroLine1: 'الصق. حمّل.',
    heroAccent: 'استمتع.',
    heroCopy: 'طريقة بسيطة لمعاينة وحفظ الوسائط المصرح لك بتنزيلها بدون تسجيل دخول.',
    urlPlaceholder: 'الصق رابط إنستقرام أو فيسبوك أو سناب شات مصرح به',
    pasteBtn: 'لصق',
    clearLabel: 'مسح الرابط',
    permissionLabel: 'لدي إذن بحفظ هذا المحتوى.',
    checkBtn: 'فحص الرابط',
    checkingBtn: 'جارٍ الفحص…',
    sampleBtn: 'جرب عينة VIDLOAD',
    downloadBtn: 'تحميل',
    checkAnotherBtn: 'فحص رابط آخر',
    faqTitle: 'كيف يعمل VIDLOAD',
    metaTitle: 'VIDLOAD — أداة تنزيل الوسائط المصرح بها',
    metaDesc: 'افحص وعاين وحمّل الوسائط المصرح بها بدون كلمات مرور أو إعلانات مزيفة.',
    toolTitles: {
      'instagram-reels': { h1: 'تحميل ريلز انستقرام', sub: 'الصق رابط ريلز مصرح به للمعاينة والحفظ بصيغة MP4.', metaTitle: 'تحميل ريلز انستقرام — VIDLOAD', metaDesc: 'تحميل ريلز انستقرام بدون تسجيل دخول.' },
      'instagram-video': { h1: 'تحميل فيديو وصور انستقرام', sub: 'الصق رابط فيديو أو صورة أو منشور متعدد.', metaTitle: 'تحميل فيديو انستقرام — VIDLOAD', metaDesc: 'معاينة وحفظ فيديو وصور انستقرام.' },
      'facebook-video': { h1: 'تحميل فيديو وريلز فيسبوك', sub: 'الصق رابط فيسبوك أو fb.watch مصرح به.', metaTitle: 'تحميل فيديو فيسبوك — VIDLOAD', metaDesc: 'تحميل فيديو وريلز فيسبوك.' },
      'snapchat-video': { h1: 'تحميل فيديو سناب شات سبوت لايت', sub: 'الصق رابط سبوت لايت أو قصة عامة مصرح بها.', metaTitle: 'تحميل فيديو سناب شات — VIDLOAD', metaDesc: 'تحميل فيديو سناب شات سبوت لايت.' },
    },
  }),
  fr: makeStrings('fr', 'ltr', {
    privacyChip: 'Sans mot de passe',
    navHome: 'Accueil',
    navIgReels: 'IG Reels',
    navIgVideo: 'Vidéo IG',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'Guide YouTube',
    heroLine1: 'Collez. Téléchargez.',
    heroAccent: 'Profitez.',
    heroCopy: 'Un outil simple pour prévisualiser et enregistrer les médias autorisés.',
    urlPlaceholder: 'Collez un lien Instagram, Facebook, Snapchat ou exemple',
    pasteBtn: 'Coller',
    clearLabel: 'Effacer',
    permissionLabel: 'J’ai la permission d’enregistrer ce média.',
    checkBtn: 'Vérifier',
    checkingBtn: 'Vérification…',
    sampleBtn: 'Utiliser l’exemple VIDLOAD',
    downloadBtn: 'Télécharger',
    checkAnotherBtn: 'Vérifier un autre lien',
    metaTitle: 'VIDLOAD — Utilitaires média autorisés',
    metaDesc: 'Prévisualisez et téléchargez vos médias autorisés sans mot de passe.',
    toolTitles: {
      'instagram-reels': { h1: 'Télécharger des Reels Instagram', sub: 'Collez un lien Reel autorisé pour prévisualiser et enregistrer en MP4.', metaTitle: 'Télécharger Reels Instagram — VIDLOAD', metaDesc: 'Téléchargez vos Reels Instagram autorisés sans connexion.' },
    },
  }),
  de: makeStrings('de', 'ltr', {
    privacyChip: 'Ohne Passwort',
    navHome: 'Start',
    navIgReels: 'IG Reels',
    navIgVideo: 'IG Video',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'YouTube-Guide',
    heroLine1: 'Einfügen. Laden.',
    heroAccent: 'Fertig.',
    heroCopy: 'Einfache Vorschau und Download für freigegebene Medien ohne Login.',
    urlPlaceholder: 'Autorisierten Instagram-, Facebook-, Snapchat- oder Beispiellink einfügen',
    pasteBtn: 'Einfügen',
    clearLabel: 'Löschen',
    permissionLabel: 'Ich habe die Erlaubnis, dieses Medium zu speichern.',
    checkBtn: 'Prüfen',
    checkingBtn: 'Prüfe…',
    sampleBtn: 'VIDLOAD-Beispiel nutzen',
    downloadBtn: 'Herunterladen',
    checkAnotherBtn: 'Weiteren Link prüfen',
    metaTitle: 'VIDLOAD — Autorisierte Medien-Tools',
    metaDesc: 'Freigegebene Medien mit echter Vorschau prüfen und herunterladen.',
    toolTitles: {
      'instagram-reels': { h1: 'Instagram Reels herunterladen', sub: 'Autorisierten Reel-Link einfügen, ansehen und als MP4 speichern.', metaTitle: 'Instagram Reels herunterladen — VIDLOAD', metaDesc: 'Autorisierte Instagram Reels ohne Login prüfen und laden.' },
    },
  }),
  tr: makeStrings('tr', 'ltr', {
    privacyChip: 'Şifre gerekmez',
    navHome: 'Ana Sayfa',
    navIgReels: 'IG Reels',
    navIgVideo: 'IG Video',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'YouTube Rehberi',
    heroLine1: 'Yapıştır. İndir.',
    heroAccent: 'Keyfini çıkar.',
    heroCopy: 'İzinli medyaları önizleyip kaydetmenin sade yolu.',
    urlPlaceholder: 'Instagram, Facebook, Snapchat veya örnek bağlantıyı yapıştır',
    pasteBtn: 'Yapıştır',
    clearLabel: 'Temizle',
    permissionLabel: 'Bu medyayı kaydetme iznim var.',
    checkBtn: 'Kontrol et',
    checkingBtn: 'Kontrol ediliyor…',
    sampleBtn: 'VIDLOAD örneğini dene',
    downloadBtn: 'İndir',
    checkAnotherBtn: 'Başka bağlantı kontrol et',
    metaTitle: 'VIDLOAD — Yetkili medya araçları',
    metaDesc: 'Şifresiz, gerçek önizlemeli medya kontrol ve indirme aracı.',
    toolTitles: {
      'instagram-reels': { h1: 'Instagram Reels İndir', sub: 'Yetkili Instagram Reel bağlantısını yapıştırın ve önizleyin.', metaTitle: 'Instagram Reels İndir — VIDLOAD', metaDesc: 'Giriş yapmadan yetkili Instagram Reels indirin.' },
    },
  }),
  ru: makeStrings('ru', 'ltr', {
    privacyChip: 'Без паролей',
    navHome: 'Главная',
    navIgReels: 'IG Reels',
    navIgVideo: 'IG Видео',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'YouTube гайд',
    heroLine1: 'Вставьте. Скачайте.',
    heroAccent: 'Готово.',
    heroCopy: 'Простой предпросмотр и сохранение разрешённых медиафайлов без входа.',
    urlPlaceholder: 'Вставьте разрешённую ссылку Instagram, Facebook, Snapchat или пример',
    pasteBtn: 'Вставить',
    clearLabel: 'Очистить',
    permissionLabel: 'У меня есть разрешение на сохранение этого файла.',
    checkBtn: 'Проверить',
    checkingBtn: 'Проверка…',
    sampleBtn: 'Попробовать пример VIDLOAD',
    downloadBtn: 'Скачать',
    checkAnotherBtn: 'Проверить другую ссылку',
    metaTitle: 'VIDLOAD — Утилиты для разрешённых медиа',
    metaDesc: 'Предпросмотр и скачивание разрешённого контента без паролей.',
    toolTitles: {
      'instagram-reels': { h1: 'Скачать Reels из Instagram', sub: 'Вставьте ссылку на разрешённый Reel для предпросмотра и сохранения MP4.', metaTitle: 'Скачать Reels Instagram — VIDLOAD', metaDesc: 'Сохраняйте разрешённые Reels без входа.' },
    },
  }),
  bn: makeStrings('bn', 'ltr', {
    privacyChip: 'পাসওয়ার্ড লাগে না',
    navHome: 'হোম',
    navIgReels: 'IG রিলস',
    navIgVideo: 'IG ভিডিও',
    navFbVideo: 'ফেসবুক',
    navSnapVideo: 'স্ন্যাপচ্যাট',
    navYtGuide: 'YouTube গাইড',
    heroLine1: 'পেস্ট করুন. ডাউনলোড করুন.',
    heroAccent: 'উপভোগ করুন.',
    heroCopy: 'অনুমোদিত মিডিয়া সহজেই প্রিভিউ ও সংরক্ষণ করার নিরাপদ মাধ্যম।',
    urlPlaceholder: 'ইনস্টাগ্রাম, ফেসবুক, স্ন্যাপচ্যাট বা স্যাম্পল লিংক পেস্ট করুন',
    pasteBtn: 'পেস্ট',
    clearLabel: 'মুছুন',
    permissionLabel: 'এই মিডিয়া সংরক্ষণ করার অনুমতি আমার আছে।',
    checkBtn: 'যাচাই করুন',
    checkingBtn: 'যাচাই হচ্ছে…',
    sampleBtn: 'VIDLOAD স্যাম্পল দেখুন',
    downloadBtn: 'ডাউনলোড',
    checkAnotherBtn: 'অন্য লিংক যাচাই করুন',
    metaTitle: 'VIDLOAD — অনুমোদিত মিডিয়া ডাউনলোডার',
    metaDesc: 'পাসওয়ার্ড ছাড়াই আসল প্রিভিউসহ অনুমোদিত মিডিয়া ডাউনলোড করুন।',
  }),
  ur: makeStrings('ur', 'rtl', {
    privacyChip: 'پاس ورڈ کی ضرورت نہیں',
    navHome: 'ہوم',
    navIgReels: 'IG ریلز',
    navIgVideo: 'IG ویڈیو',
    navFbVideo: 'فیس بک',
    navSnapVideo: 'اسنیپ چیٹ',
    navYtGuide: 'YouTube گائیڈ',
    heroLine1: 'پیسٹ کریں۔ ڈاؤن لوڈ کریں۔',
    heroAccent: 'لطف اٹھائیں۔',
    heroCopy: 'اجازت یافتہ میڈیا کو محفوظ طریقے سے دیکھنے اور ڈاؤن لوڈ کرنے کا آسان طریقہ۔',
    urlPlaceholder: 'انسٹاگرام، فیس بک، اسنیپ چیٹ یا سیمپل لنک پیسٹ کریں',
    pasteBtn: 'پیسٹ',
    clearLabel: 'صاف کریں',
    permissionLabel: 'مجھے یہ میڈیا محفوظ کرنے کی اجازت ہے۔',
    checkBtn: 'چیک کریں',
    checkingBtn: 'چیک ہو رہا ہے…',
    sampleBtn: 'VIDLOAD سیمپل استعمال کریں',
    downloadBtn: 'ڈاؤن لوڈ',
    checkAnotherBtn: 'دوسرا لنک چیک کریں',
    metaTitle: 'VIDLOAD — مجاز میڈیا ڈاؤن لوڈر',
    metaDesc: 'بغیر پاس ورڈ حقیقی پری ویو کے ساتھ مجاز میڈیا ڈاؤن لوڈ کریں۔',
  }),
  vi: makeStrings('vi', 'ltr', {
    privacyChip: 'Không cần mật khẩu',
    navHome: 'Trang chủ',
    navIgReels: 'IG Reels',
    navIgVideo: 'Video IG',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'Hướng dẫn YouTube',
    heroLine1: 'Dán. Tải về.',
    heroAccent: 'Tận hưởng.',
    heroCopy: 'Xem trước và lưu nhanh các tệp phương tiện bạn được phép tải.',
    urlPlaceholder: 'Dán liên kết Instagram, Facebook, Snapchat hoặc mẫu',
    pasteBtn: 'Dán',
    clearLabel: 'Xóa',
    permissionLabel: 'Tôi có quyền lưu nội dung này.',
    checkBtn: 'Kiểm tra',
    checkingBtn: 'Đang kiểm tra…',
    sampleBtn: 'Dùng mẫu VIDLOAD',
    downloadBtn: 'Tải xuống',
    checkAnotherBtn: 'Kiểm tra liên kết khác',
    metaTitle: 'VIDLOAD — Tiện ích tải media được phép',
    metaDesc: 'Xem trước và tải video được phép không cần đăng nhập.',
  }),
  th: makeStrings('th', 'ltr', {
    privacyChip: 'ไม่ต้องใช้รหัสผ่าน',
    navHome: 'หน้าแรก',
    navIgReels: 'IG Reels',
    navIgVideo: 'วิดีโอ IG',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'คู่มือ YouTube',
    heroLine1: 'วางลิงก์ ดาวน์โหลด',
    heroAccent: 'ง่ายดาย',
    heroCopy: 'ดูตัวอย่างและบันทึกสื่อที่คุณได้รับอนุญาตอย่างโปร่งใส',
    urlPlaceholder: 'วางลิงก์ Instagram, Facebook, Snapchat หรือตัวอย่าง',
    pasteBtn: 'วาง',
    clearLabel: 'ล้างลิงก์',
    permissionLabel: 'ฉันได้รับอนุญาตให้บันทึกสื่อนี้',
    checkBtn: 'ตรวจสอบสื่อ',
    checkingBtn: 'กำลังตรวจสอบ…',
    sampleBtn: 'ลองใช้ตัวอย่าง VIDLOAD',
    downloadBtn: 'ดาวน์โหลด',
    checkAnotherBtn: 'ตรวจสอบลิงก์อื่น',
    metaTitle: 'VIDLOAD — เครื่องมือสื่อที่ได้รับอนุญาต',
    metaDesc: 'ดูตัวอย่างและดาวน์โหลดสื่อที่ได้รับอนุญาตโดยไม่ต้องเข้าสู่ระบบ',
  }),
  ja: makeStrings('ja', 'ltr', {
    privacyChip: 'パスワード不要',
    navHome: 'ホーム',
    navIgReels: 'IGリール',
    navIgVideo: 'IG動画',
    navFbVideo: 'Facebook',
    navSnapVideo: 'Snapchat',
    navYtGuide: 'YouTubeガイド',
    heroLine1: '貼る。保存。',
    heroAccent: 'シンプル。',
    heroCopy: '許可されたメディアを実際のプレビュー付きでシンプルに確認・保存できます。',
    urlPlaceholder: 'Instagram、Facebook、Snapchat、またはサンプルURLを貼り付け',
    pasteBtn: '貼り付け',
    clearLabel: 'クリア',
    permissionLabel: 'このメディアを保存する許可があります。',
    checkBtn: 'メディア確認',
    checkingBtn: '確認中…',
    sampleBtn: 'VIDLOADサンプルを使う',
    downloadBtn: 'ダウンロード',
    checkAnotherBtn: '別のリンクを確認',
    metaTitle: 'VIDLOAD — 許可メディア保存ユーティリティ',
    metaDesc: 'ログイン不要・実プレビュー対応の許可メディア確認ツール。',
  }),
};

export function getToolHref(tool: ToolKey, locale: Locale): string {
  const seg = locale === 'en' ? '' : `/${locale === 'pt-BR' ? 'pt-br' : locale}`;
  if (tool === 'home') return seg ? `${seg}/` : '/';
  return `${seg}/${TOOL_SLUGS[tool][locale]}/`;
}

export function buildHreflangAlternates(tool: ToolKey, siteUrl: string): Record<string, string> {
  const base = siteUrl.replace(/\/$/, '');
  const languages: Record<string, string> = {};
  for (const loc of Object.keys(TRANSLATIONS) as Locale[]) {
    const hreflang = loc === 'pt-BR' ? 'pt-BR' : loc;
    languages[hreflang] = `${base}${getToolHref(tool, loc)}`;
  }
  languages['x-default'] = `${base}${getToolHref(tool, 'en')}`;
  return languages;
}

export function findToolBySlug(locale: Locale, slug: string): Exclude<ToolKey, 'home'> | undefined {
  return TOOL_KEYS.find(key => TOOL_SLUGS[key][locale] === slug);
}
