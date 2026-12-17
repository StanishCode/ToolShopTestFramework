import {
  test as base,
  request as playwrightRequest,
  type Page,
  type Response,
} from "@playwright/test";
import { RegisterPage } from "./pages/RegisterPage";
import { SignInPage } from "./pages/SignInPage";
import { HomePage } from "./pages/HomePage";
import { ProductPage } from "./pages/ProductPage";
import { CartCheckoutPage } from "./pages/CartCheckoutPage";
import { UserAPI } from "./api/clients/user.api";
import { ProductAPI } from "./api/clients/product.api";
import { CartAPI } from "./api/clients/cart.api";
import { UserDataGenerator } from "./utils/user-data-generator";
import { env } from "./config/env";

type TestFixtures = {
  registerPage: RegisterPage;
  signinPage: SignInPage;
  homePage: HomePage;
  productPage: ProductPage;
  cartCheckoutPage: CartCheckoutPage;
  userAPI: UserAPI;
  productAPI: ProductAPI;
  cartAPI: CartAPI;
  createdUsers: string[];
  createdUserEmails: string[];
};

type WorkerFixtures = {
  userDataGen: UserDataGenerator;
};

const newApiContext = () => playwrightRequest.newContext({ baseURL: env.apiURL });

const CLOUDFLARE_SKIP_REASON =
  "Cloudflare bot challenge blocked this run; the site is unreachable from this environment, not a product failure.";

async function isCloudflareChallenge(
  page: Page,
  response: Response | null,
): Promise<boolean> {
  if (response?.headers()["cf-mitigated"] === "challenge") return true;
  const title = await page.title().catch(() => "");
  if (/just a moment/i.test(title)) return true;
  return page
    .getByText("Performing security verification")
    .isVisible()
    .catch(() => false);
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Skip (rather than fail) a test when Cloudflare serves a bot challenge
  // instead of the app, which happens intermittently on CI runner IPs.
  page: async ({ page }, use, testInfo) => {
    const markChallenged = (url: string) => {
      testInfo.annotations.push({
        type: "cloudflare-challenge",
        description: url,
      });
    };

    // 1. Challenge served directly by page.goto(): skip right away.
    const originalGoto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await originalGoto(url, options);
      if (await isCloudflareChallenge(page, response)) {
        markChallenged(url);
        testInfo.skip(true, CLOUDFLARE_SKIP_REASON);
      }
      return response;
    };

    // 2. Challenge served by any other navigation (a click, form submit or
    // app redirect). We can't throw a skip from an event listener, so record
    // it and decide once the test has finished.
    let challengedUrl: string | undefined;
    page.on("response", (response) => {
      if (
        response.frame() === page.mainFrame() &&
        response.request().isNavigationRequest() &&
        response.headers()["cf-mitigated"] === "challenge"
      ) {
        challengedUrl ??= response.url();
      }
    });

    await use(page);

    // If the test failed while Cloudflare was blocking the page, the failure
    // says nothing about the app: report it as skipped instead. Playwright
    // has no API to skip after the fact, so set the result fields directly.
    const failed =
      testInfo.status === "failed" || testInfo.status === "timedOut";
    if (!failed) return;
    if (!challengedUrl && (await isCloudflareChallenge(page, null))) {
      challengedUrl = page.url();
    }
    if (challengedUrl) {
      markChallenged(challengedUrl);
      testInfo.annotations.push({
        type: "skip",
        description: CLOUDFLARE_SKIP_REASON,
      });
      testInfo.status = "skipped";
      testInfo.expectedStatus = "skipped";
    }
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  signinPage: async ({ page }, use) => {
    await use(new SignInPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartCheckoutPage: async ({ page }, use) => {
    await use(new CartCheckoutPage(page));
  },
  userAPI: async ({}, use) => {
    const apiContext = await newApiContext();
    await use(new UserAPI(apiContext));
    await apiContext.dispose();
  },
  productAPI: async ({}, use) => {
    const apiContext = await newApiContext();
    await use(new ProductAPI(apiContext));
    await apiContext.dispose();
  },
  cartAPI: async ({}, use) => {
    const apiContext = await newApiContext();
    await use(new CartAPI(apiContext));
    await apiContext.dispose();
  },
  createdUserEmails: async ({}, use) => {
    await use([]);
  },
  createdUsers: async ({ createdUserEmails }, use, testInfo) => {
    const ids: string[] = [];
    await use(ids);

    if (ids.length === 0 && createdUserEmails.length === 0) return;

    const apiContext = await newApiContext();
    const userApi = new UserAPI(apiContext);
    const failures: string[] = [];

    try {
      const token = await userApi.getAdminToken();

      for (const email of createdUserEmails) {
        const response = await userApi.searchUsers(email, token);
        const { data } = await response.json();
        const match = data?.find(
          (user: { email: string }) => user.email === email,
        );
        if (match) ids.push(match.id);
      }

      const uniqueIds = [...new Set(ids.filter(Boolean))];
      const results = await Promise.all(
        uniqueIds.map(async (id) => ({
          id,
          status: (await userApi.deleteUser(id, token)).status(),
        })),
      );
      for (const { id, status } of results) {
        if (status !== 204 && status !== 404) {
          failures.push(`${id} (status ${status})`);
        }
      }
    } catch (error) {
      failures.push(String(error));
    } finally {
      await apiContext.dispose();
    }

    if (failures.length > 0) {
      testInfo.annotations.push({
        type: "cleanup-failed",
        description: `Could not delete users: ${failures.join(", ")}`,
      });
    }
  },
  userDataGen: [
    async ({}, use) => {
      await use(new UserDataGenerator());
    },
    { scope: "worker" },
  ],
});

export { expect } from "@playwright/test";
