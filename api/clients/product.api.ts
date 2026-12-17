import { APIRequestContext } from "@playwright/test";

export class ProductAPI {
  constructor(private request: APIRequestContext) {}

  async searchProducts(keyword: string) {
    return await this.request.get("/products/search", {
      params: { q: keyword },
    });
  }

  async getFirstProductInfo(keyword: string) {
    const response = await this.searchProducts(keyword);
    const products = await response.json();

    return products.data[0];
  }
}
