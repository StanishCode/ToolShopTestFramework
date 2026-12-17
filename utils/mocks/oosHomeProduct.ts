import { Page } from "@playwright/test";

export async function oosHomeProduct(page: Page) {
  await page.route(
    (url) => url.pathname === "/products",
    async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      const [firstProduct] = body.data;
      firstProduct.in_stock = false;
      body.data = [firstProduct];

      await route.fulfill({ response, body: JSON.stringify(body) });
    },
  );
}
