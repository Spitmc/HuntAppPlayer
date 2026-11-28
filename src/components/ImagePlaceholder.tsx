import { ImageIcon } from "lucide-react";

interface ImagePlaceholderProps {
  className?: string;
}

/**
 * Placeholder shown instead of an image until API provides real images.
 * Its size is set by the parent with className (ex: "size-20").
 */
function ImagePlaceholder({ className = "" }: ImagePlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center border border-secondary/15 bg-accent/40 text-secondary/60 ${className}`}
    >
      <ImageIcon className="size-7" strokeWidth={1.5} />
    </div>
  );
}

export default ImagePlaceholder;
