export type ThumbColor = "rose" | "green" | "sand" | "plum";

export function MiniWindowThumb({
  color = "rose",
  file,
  preview,
  tall = false,
}: {
  color?: ThumbColor;
  file: string;
  preview: string[];
  tall?: boolean;
}) {
  const classes = tall
    ? `project-thumb project-thumb--${color} project-thumb--tall`
    : `project-thumb project-thumb--${color}`;
  return (
    <div className={classes} aria-hidden="true">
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
