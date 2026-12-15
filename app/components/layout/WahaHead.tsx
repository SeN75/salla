import { useTheme } from '@salla.sa/twilight-theme-engine/hooks/useTheme';
import { headingFont } from '../../lib/wahaSettings';

/**
 * خطوط واحة: خط العناوين الذي يختاره التاجر (Changa افتراضياً) وNoto Naskh Arabic لنصوص القراءة.
 * React 19 ينقل <link rel="stylesheet" precedence> إلى <head> تلقائياً.
 * يكتب --font-display-face و --display-wt اللذين تقرأهما رموز 06-waha/_tokens.scss.
 */
export function WahaHead() {
  const { settings } = useTheme();
  const font = headingFont(settings?.heading_font);
  const family = font.family.replace(/ /g, '+');
  const href = `https://fonts.googleapis.com/css2?family=${family}:wght@${font.weight}&family=Noto+Naskh+Arabic:wght@400;700&display=swap`;

  return (
    <>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={href} precedence="default" />
      <style>{`:root{--font-display-face:"${font.family}";--display-wt:${font.weight};}`}</style>
    </>
  );
}
