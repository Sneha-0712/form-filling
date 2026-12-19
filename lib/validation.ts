import type { FormErrors, FormField, FormValues } from "@/types/record";

export const EMPTY_FORM: FormValues = {
  name: "",
  age: "",
  mobile: "",
  address: "",
};

export const LIMITS = {
  nameMax: 50,
  addressMax: 250,
  ageMin: 1,
  ageMax: 120,
} as const;

const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]*$/;
// Optional country code (+1 to +999), then exactly 10 digits.
const MOBILE_PATTERN = /^(\+\d{1,3})?\d{10}$/;

/** Removes spaces, dashes and brackets so "+91 98765-43210" validates. */
export function normalizeMobile(value: string): string {
  return value.replace(/[\s\-()]/g, "");
}

export function validateField(field: FormField, raw: string): string | undefined {
  const value = raw.trim();

  switch (field) {
    case "name":
      if (!value) return "Name is required.";
      if (value.length < 2) return "Name must be at least 2 characters.";
      if (value.length > LIMITS.nameMax)
        return `Name must be at most ${LIMITS.nameMax} characters.`;
      if (!NAME_PATTERN.test(value))
        return "Name can only contain letters, spaces, dots, hyphens and apostrophes.";
      return undefined;

    case "age": {
      if (!value) return "Age is required.";
      if (!/^\d+$/.test(value)) return "Age must be a whole number.";
      const age = Number(value);
      if (age < LIMITS.ageMin || age > LIMITS.ageMax)
        return `Age must be between ${LIMITS.ageMin} and ${LIMITS.ageMax}.`;
      return undefined;
    }

    case "mobile": {
      if (!value) return "Mobile number is required.";
      const mobile = normalizeMobile(value);
      if (/[^\d+]/.test(mobile)) return "Mobile number can only contain digits.";
      if (!MOBILE_PATTERN.test(mobile))
        return "Enter a valid 10-digit mobile number (optionally with a country code, e.g. +91).";
      return undefined;
    }

    case "address":
      if (!value) return "Address is required.";
      if (value.length < 5) return "Address must be at least 5 characters.";
      if (value.length > LIMITS.addressMax)
        return `Address must be at most ${LIMITS.addressMax} characters.`;
      return undefined;
  }
}

export function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  (Object.keys(values) as FormField[]).forEach((field) => {
    const error = validateField(field, values[field]);
    if (error) errors[field] = error;
  });
  return errors;
}

export function hasErrors(errors: FormErrors): boolean {
  return Object.values(errors).some(Boolean);
}
