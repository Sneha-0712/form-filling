"use server";

import { redirect } from "next/navigation";
import {
  AuthConfigError,
  checkCredentials,
  endAdminSession,
  startAdminSession,
} from "@/lib/auth";

export interface LoginState {
  error?: string;
  username?: string;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Please enter your username and password.", username };
  }

  try {
    if (!checkCredentials(username, password)) {
      // Slow down repeated guessing.
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { error: "Invalid username or password.", username };
    }
  } catch (error) {
    if (error instanceof AuthConfigError) return { error: error.message, username };
    throw error;
  }

  await startAdminSession(username);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endAdminSession();
  redirect("/admin/login");
}
