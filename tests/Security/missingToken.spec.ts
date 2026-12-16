import { test, expect } from "../../fixtures";

test("user cannot access protected api path without token", async ({
  userAPI,
}) => {
  const response = await userAPI.getCurrentUser();

  expect(response.status()).toBe(401);
  expect(await response.json()).toMatchObject({ message: "Unauthorized" });
});
