import { useId } from "react";

interface FormFieldProps {
  autoComplete?: string;
  error?: string;
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type?: "email" | "password" | "text";
}

function FormField({
  autoComplete = "on",
  error = "",
  label,
  name,
  placeholder = "",
  required = false,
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
        name={name}
        placeholder={placeholder}
        required={required}
        type={type}
      />
      <p className="min-h-5 text-sm text-red-700">{error}</p>
    </div>
  );
}

export default FormField;
