// إعدادات واحة المعلنة في twilight.json
import '@salla.sa/twilight-theme-engine/types';

declare module '@salla.sa/twilight-theme-engine/types' {
  interface ThemeSettings {
    /** خط العناوين: نص أو [{ value }] */
    heading_font?: string | Array<{ value?: string }>;
    /** الحركة عند التمرير (افتراضياً مفعّلة) */
    enable_animations?: boolean;
  }
}
