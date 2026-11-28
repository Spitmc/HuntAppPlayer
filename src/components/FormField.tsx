import { useId, useState } from "react";

interface FormFieldProps {
  autoComplete?: string;
  error?: string;
  label: string;
  maxLength?: number;
  minLength?: number;
  name: string;
  // Regular expression the whole value must match; "title" is the message shown when it does not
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
  const id = useId(),
    // Message of the browser validation: its own bubble is not shown by every browser
    [validationError, setValidationError] = useState(""),
    handleInvalid = (event: React.InvalidEvent<HTMLInputElement>) => {
      // Hides the bubble, the message is shown under the field instead
      event.preventDefault();

      const input = event.currentTarget;

      setValidationError(
        input.validity.patternMismatch && title
          ? title
          : input.validationMessage,
      );

      // Canceling the event also cancels the focus: it is given back to the first invalid field
      if (input.form?.querySelector(":invalid") === input) {
        input.focus();
      }
    };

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
        onInput={() => {
          setValidationError("");
        }}
        onInvalid={handleInvalid}
        pattern={pattern}
        placeholder={placeholder}
        required={required}
        title={title}
        type={type}
      />
      <p className="min-h-5 text-sm text-red-700">{error || validationError}</p>
    </div>
  );
}

export default FormField;
