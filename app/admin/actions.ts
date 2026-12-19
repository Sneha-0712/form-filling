"use server";

import { redirect } from "next/navigation";
import { endAdminSession, startAdminSession, verifyAdminCredentials } from "@/lib/auth";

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
  if (username.length > 50 || password.length > 200) {
    return { error: "Invalid username or password.", username };
  }

  let admin;
  try {
    admin = await verifyAdminCredentials(username, password);
  } catch (error) {
    console.error(error);
    return { error: "Could not reach the database. Please try again.", username };
  }

  if (!admin) {
    // Slow down repeated guessing.
    await new Promise((resolve) => setTimeout(resolve, 800));
    return { error: "Invalid username or password.", username };
  }

  await startAdminSession(admin.userId);
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endAdminSession();
  redirect("/admin/login");
}
