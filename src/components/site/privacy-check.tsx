import { Link } from "@tanstack/react-router";

import { Checkbox } from "@/components/ui/checkbox";

export function PrivacyCheck({
  id,
  checked,
  onChange,
  error,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string | undefined;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(value) => onChange(value === true)}
          className="mt-0.5 size-5 border-input"
          {...(error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {})}
        />
        <label htmlFor={id} className="text-sm leading-snug">
          Acepto la{" "}
          <Link to="/politica-de-privacidad" className="font-medium underline underline-offset-4">
            política de privacidad
          </Link>
          .
        </label>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
