interface ImagePlaceholderProps {
  className?: string;
}

/**
 * Grey block shown instead of an image until API provides real images.
 * Its size is set by the parent with className (ex: "h-20 w-20").
 */

function ImagePlaceholder({ className = "" }: ImagePlaceholderProps) {
  return (
    <div
      className={`flex items-center justify-center bg-gray-200 text-sm text-gray-500 ${className}`}
    >
      Image
    </div>
  );
}

export default ImagePlaceholder;
