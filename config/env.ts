import { existsSync } from "node:fs";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. Copy .env.example to .env or set it in CI secrets.`,
    );
  }
  return value;
}

export const env = {
  baseURL: process.env.BASE_URL || "https://practicesoftwaretesting.com",
  apiURL: process.env.API_URL || "https://api.practicesoftwaretesting.com",
  get adminEmail() {
    return required("ADMIN_EMAIL");
  },
  get adminPassword() {
    return required("ADMIN_PASSWORD");
  },
};
