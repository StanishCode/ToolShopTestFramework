import { APIRequestContext } from "@playwright/test";

export class CartAPI {
  constructor(private request: APIRequestContext) {}

  async createNewCart() {
    const createResponse = await this.request.post("/carts");
    const { id } = await createResponse.json();
    const statusCode = createResponse.status();

    return { id, statusCode };
  }

  async getCart(cartID: string) {
    const response = await this.request.get(`/carts/${cartID}`);
    const cartInfo = await response.json();
    const totalItems = cartInfo.cart_items.reduce(
      (total: number, item: { quantity: number }) => total + item.quantity,
      0,
    );
    const statusCode = response.status();

    return { cartInfo, totalItems, statusCode };
  }

  async addToCart(
    cartID: string,
    productInfo: { product_id: string; quantity: number },
  ) {
    return await this.request.post(`/carts/${cartID}`, { data: productInfo });
  }
}
