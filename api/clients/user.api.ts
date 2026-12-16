import { APIRequestContext } from "@playwright/test";
import { env } from "../../config/env";

type LoginInfo = { email: string; password: string };

export class UserAPI {
  constructor(private request: APIRequestContext) {}

  async createUser(userData: object) {
    return this.request.post("/users/register", { data: userData });
  }

  async loginUser(loginInfo: LoginInfo) {
    const response = await this.request.post("/users/login", {
      data: loginInfo,
    });
    const statusCode = response.status();
    const { access_token } = await response.json();

    return { access_token, statusCode };
  }

  async getAdminToken(): Promise<string> {
    const { access_token, statusCode } = await this.loginUser({
      email: env.adminEmail,
      password: env.adminPassword,
    });
    if (statusCode !== 200) {
      throw new Error(`Admin login failed with status ${statusCode}`);
    }
    return access_token;
  }

  async logoutUser(token: string) {
    return this.request.get("/users/logout", {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getCurrentUser(token?: string) {
    return this.request.get("/users/me", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }

  async searchUsers(keyword: string, token: string) {
    return this.request.get("/users/search", {
      params: { q: keyword },
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async deleteUser(id: string, token: string) {
    return this.request.delete(`/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
