// UI chrome strings. Research data (game text) stays in English.
const AR = {
  Dashboard: 'الرئيسية', 'My Journey': 'رحلتي', 'All Games': 'كل الألعاب', 'Story Timeline': 'الخط الزمني',
  Watchlist: 'قائمة المشاهدة', 'Mission Tracker': 'متتبع المهام', 'PlayStation Plus': 'بلايستيشن بلس',
  'Prices & Deals': 'الأسعار والعروض', 'Buying Planner': 'مخطط الشراء', Characters: 'الشخصيات',
  'Game Comparison': 'مقارنة الألعاب', Settings: 'الإعدادات', Search: 'بحث', 'Play next': 'العب التالي',
  'Watch next': 'شاهد التالي', 'Continue journey': 'تابع الرحلة', 'Mark completed': 'تم الإنهاء', Completed: 'مكتمل',
  'Franchise progress': 'تقدم السلسلة', 'Remaining hours': 'الساعات المتبقية', 'Remaining video': 'الفيديو المتبقي',
  'Remaining cost': 'التكلفة المتبقية', 'Open on YouTube': 'افتح على يوتيوب', 'Mark watched': 'تمت المشاهدة',
  Watched: 'تمت المشاهدة', Details: 'التفاصيل', Owned: 'أملكها', Wishlist: 'أمنيات', 'Show spoilers': 'إظهار الحرق',
  Language: 'اللغة', Region: 'المنطقة', Export: 'تصدير', Import: 'استيراد', Reset: 'إعادة ضبط', PLAY: 'العب',
  WATCH: 'شاهد', OPTIONAL: 'اختياري', SKIP: 'تخطَّ', 'Not Started': 'لم يبدأ', 'In Progress': 'جارٍ',
  Skipped: 'تم التخطي', 'Best verified price': 'أفضل سعر موثّق', 'Story year': 'سنة الأحداث', Released: 'الإصدار',
}
export const t = (lang, s) => (lang === 'ar' ? AR[s] ?? s : s)
