import { test, expect } from "../../fixtures";
import { setCart } from "../../utils/set-cart";

test("user can remove an item from the cart", async ({
  cartAPI,
  productAPI,
  cartCheckoutPage,
  page,
}) => {
  const quantity = 1;
  const cart = await cartAPI.createNewCart();

  //TODO: exception handling for api timeout
  //search product and add to cart thru api
  const productInfo: any = await productAPI.getFirstProductInfo("hammer");
  await cartAPI.addToCart(cart.id, {
    product_id: productInfo.id,
    quantity: quantity,
  });

  const { cartInfo, totalItems } = await cartAPI.getCart(cart.id);

  //set cart session info
  await setCart(page, cartInfo.id, totalItems.toString());
  await cartCheckoutPage.goToCheckout();
  await expect(cartCheckoutPage.getCartItems()).toBeVisible({ timeout: 15000 });

  await Promise.all([
    page.waitForResponse(
      (response) =>
        response
          .url()
          .includes(`/carts/${cart.id}/product/${productInfo.id}`) &&
        response.request().method() === "DELETE",
    ),
    cartCheckoutPage.removeProduct(0),
  ]);

  await expect(cartCheckoutPage.getBanner()).toContainText("Product deleted.");
  await expect(cartCheckoutPage.getCartItems()).toBeHidden();
  await expect(cartCheckoutPage.getEmptyCartMessage()).toBeVisible();
});
