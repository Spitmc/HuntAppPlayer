import { useId } from "react";

interface FormFieldProps {
  autoComplete?: string;
  error?: string;
  label: string;
  maxLength?: number;
  minLength?: number;
  name: string;
  // Regular expression the whole value must match; "title" explains it in the browser message
  pattern?: string;
  placeholder?: string;
  required?: boolean;
  title?: string;
  type?: "email" | "password" | "text";
}

function FormField({
  autoComplete = "on",
  error = "",
  label,
  maxLength,
  minLength,
  name,
  pattern,
  placeholder = "",
  required = false,
  title,
  type = "text",
}: FormFieldProps) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id}>{label}</label>
      <input
        autoComplete={autoComplete}
        className="rounded border px-3 py-2"
        id={id}
        maxLength={maxLength}
        minLength={minLength}
        name={name}
        pattern={pattern}
        placeholder={placeholder}
        required={required}
        title={title}
        type={type}
      />
      <p className="min-h-5 text-sm text-red-700">{error}</p>
    </div>
  );
}

export default FormField;
