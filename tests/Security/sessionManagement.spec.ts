import { test, expect } from "../../fixtures";
import { loginUI } from "../../utils/login-ui";

test("user cannot access account page after signing out", async ({
  userAPI,
  userDataGen,
  createdUsers,
  page,
  homePage,
  signinPage,
}) => {
  const newUser = userDataGen.generateUser();
  const response = await userAPI.createUser(newUser);
  expect(response.status()).toBe(201);
  createdUsers.push((await response.json()).id);

  const { access_token, statusCode } = await userAPI.loginUser({
    email: newUser.email,
    password: newUser.password,
  });
  expect(statusCode).toBe(200);

  await loginUI(page, access_token, "/account");
  await expect(page).toHaveURL(/\/account$/);

  await homePage.clickAccountTab();
  await homePage.clickSignOut();
  await expect(signinPage.getSignupHeading()).toBeVisible();

  await page.goto("/account");
  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(signinPage.getSignupHeading()).toBeVisible();
});

test("token is rejected by the API after logout", async ({
  userAPI,
  userDataGen,
  createdUsers,
}) => {
  const newUser = userDataGen.generateUser();
  const response = await userAPI.createUser(newUser);
  expect(response.status()).toBe(201);
  createdUsers.push((await response.json()).id);

  const { access_token, statusCode } = await userAPI.loginUser({
    email: newUser.email,
    password: newUser.password,
  });
  expect(statusCode).toBe(200);
  expect((await userAPI.getCurrentUser(access_token)).status()).toBe(200);

  const logoutResponse = await userAPI.logoutUser(access_token);
  expect(logoutResponse.ok()).toBeTruthy();

  expect((await userAPI.getCurrentUser(access_token)).status()).toBe(401);
});
