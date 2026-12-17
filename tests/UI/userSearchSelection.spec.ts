//TODO: Need to refactor test case to be CI compatible

import { test } from "../../fixtures";
import { expect } from "@playwright/test";

test.fixme("User selects first result from search", async ({
  homePage,
  productPage,
  page,
}) => {
  //TODO: look at userSearch test to fix synchornization issue
  const keyword = "Combination Pliers";

  await homePage.goToHomePage();

  await homePage.searchProduct(keyword);

  const productInfo = await homePage.getFirstProductInfo();
  await homePage.selectFirstProduct();

  //Validate product page matches selected search result
  const pdpInfo = await productPage.getProductInfo();
  expect(productInfo.productName).toBe(pdpInfo.name);
});
