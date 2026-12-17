import { test, expect } from "../../fixtures";

test("User can login successfully with valid credentials", async ({
  userAPI,
  userDataGen,
  createdUsers,
  signinPage,
  page,
}) => {
  const newUser = userDataGen.generateUser();
  const response = await userAPI.createUser(newUser);
  expect(response.status()).toBe(201);
  createdUsers.push((await response.json()).id);

  await signinPage.goToSignInPage();
  await expect(signinPage.getSignupHeading()).toBeVisible();
  await signinPage.signInAccount(newUser.email, newUser.password);

  await expect(page).toHaveURL(/\/account$/);
  await expect(signinPage.getLoginTab()).toContainText(
    `${newUser.first_name} ${newUser.last_name}`,
  );
});
