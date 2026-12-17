import { test, expect } from "../../fixtures";
import { oosHomeProduct } from "../../utils/mocks/oosHomeProduct";

test("unavailable products display out of stock message", async ({
  homePage,
  page,
}) => {
  //register initial product api call
  await oosHomeProduct(page);
  await homePage.goToHomePage();

  //validate out of stock message is displayed
  await expect(homePage.getFirstProduct()).toBeVisible();
  const { productAvailability } = await homePage.getFirstProductInfo();
  await expect(productAvailability.first()).toContainText("Out of stock");
});
