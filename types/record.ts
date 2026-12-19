/** A single saved record shown in the data table. */
export interface PersonRecord {
  id: string;
  name: string;
  age: number;
  mobile: string;
  address: string;
  createdAt: number;
  updatedAt?: number;
}

/** Raw form values – every input is a string while the user is typing. */
export interface FormValues {
  name: string;
  age: string;
  mobile: string;
  address: string;
}

export type FormField = keyof FormValues;

export type FormErrors = Partial<Record<FormField, string>>;

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}
