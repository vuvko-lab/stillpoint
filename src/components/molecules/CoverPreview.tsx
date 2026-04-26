import previewImg from "../../assets/pre-preview.png";

interface CoverPreviewProps {
  title: string;
  subtitle: string;
  titleFontSize?: number;
  subtitleFontSize?: number;
  titleColor?: string;
  subtitleColor?: string;
  titleTop?: number;
  titleLeft?: number;
  subtitleTop?: number;
  subtitleLeft?: number;
  titleFontWeight?: number;
  subtitleFontWeight?: number;
  titleLetterSpacing?: number;
  subtitleLetterSpacing?: number;
}

export function CoverPreview({
  title,
  subtitle,
  titleFontSize = 96,
  subtitleFontSize = 28,
  titleColor = "#dcf2ff",
  subtitleColor = "#ade2ff",
  titleTop = 120,
  titleLeft = 40,
  subtitleTop = 240,
  subtitleLeft = 40,
  titleFontWeight = 800,
  subtitleFontWeight = 500,
  titleLetterSpacing = 0.04,
  subtitleLetterSpacing = 0.06,
}: CoverPreviewProps) {
  return (
    <div
      style={{
        position: "relative",
        width: 630,
        height: 500,
        backgroundImage: `url(${previewImg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: `${titleTop}px`,
          left: `${titleLeft}px`,
          fontSize: `${titleFontSize}px`,
          fontWeight: titleFontWeight,
          color: titleColor,
          letterSpacing: `${titleLetterSpacing}em`,
          lineHeight: 1.1,
          textShadow: `0 0 20px rgba(0, 0, 0, 0.8), 0 2px 6px rgba(0, 0, 0, 0.6)`,
          fontFamily: "inherit",
        }}
      >
        {title}
      </div>
      <div
        style={{
          position: "absolute",
          top: `${subtitleTop}px`,
          left: `${subtitleLeft}px`,
          fontSize: `${subtitleFontSize}px`,
          fontWeight: subtitleFontWeight,
          color: subtitleColor,
          letterSpacing: `${subtitleLetterSpacing}em`,
          textTransform: "uppercase",
          textShadow: `0 0 15px rgba(0, 0, 0, 0.8), 0 1px 4px rgba(0, 0, 0, 0.6)`,
          fontFamily: "inherit",
        }}
      >
        {subtitle}
      </div>
    </div>
  );
}
