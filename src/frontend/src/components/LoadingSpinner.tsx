interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

const SIZE_MAP = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-10 w-10 border-[3px]",
};

export default function LoadingSpinner({
  size = "md",
  label,
  className = "",
}: LoadingSpinnerProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 ${className}`}
      aria-label={label ?? "Loading"}
      aria-busy="true"
    >
      <span
        aria-hidden="true"
        className={[
          "inline-block animate-spin rounded-full border-transparent",
          "border-t-primary border-l-primary",
          SIZE_MAP[size],
        ].join(" ")}
        style={{ borderStyle: "solid" }}
      />
      {label && (
        <span className="font-mono text-xs text-muted-foreground">{label}</span>
      )}
    </span>
  );
}

export function LoadingPanel({
  label = "Loading data...",
}: { label?: string }) {
  return (
    <div className="flex h-48 items-center justify-center" aria-busy="true">
      <LoadingSpinner size="lg" label={label} />
    </div>
  );
}
