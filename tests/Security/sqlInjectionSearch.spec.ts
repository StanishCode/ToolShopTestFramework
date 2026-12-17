import { test, expect } from "../../fixtures";

test("user cannot inject sql in search", async ({ homePage }) => {
  await homePage.goToHomePage();
  //Helps prevent flakiness since search bar is ready by the time the first product loads
  await expect(homePage.getFirstProduct()).toBeVisible();
  await homePage.searchProduct("' OR 1=1 --");
  await expect(homePage.getNoResultsMsg()).toBeVisible();
});
