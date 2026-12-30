export type ThumbColor = "rose" | "green" | "sand" | "plum";

export function MiniWindowThumb({
  color = "rose",
  file,
  preview,
}: {
  color?: ThumbColor;
  file: string;
  preview: string[];
}) {
  return (
    <div className={`project-thumb project-thumb--${color}`} aria-hidden="true">
      <div className="mini-window">
        <div className="mini-window-bar">{file}</div>
        <div className="mini-window-body">
          {preview.map((line, index) => (
            <span
              key={`${file}-${line}`}
              className={index === 1 ? "mini-window-accent" : undefined}
            >
              {line}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
