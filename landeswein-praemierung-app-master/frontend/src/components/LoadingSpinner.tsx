interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export default function LoadingSpinner({
  size = "md",
  className = "text-red-500",
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "w-5 h-5 border-2",
    md: "w-8 h-8 border-4",
    lg: "w-12 h-12 border-4",
    xl: "w-32 h-32 border-8",
  };

  return (
    <div className="flex items-center justify-center h-full">
      <div
        className={`
          animate-spin 
          rounded-full 
          border-solid 
          border-current 
          border-r-transparent 
          ${sizeClasses[size]} 
          ${className}
        `}
        role="status"
      >
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
}
