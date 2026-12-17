import { test, expect } from "../../fixtures";

test("User cannot login with an incorrect password", async ({
  userAPI,
  userDataGen,
  createdUsers,
  signinPage,
}) => {
  const newUser = userDataGen.generateUser();
  const response = await userAPI.createUser(newUser);
  expect(response.status()).toBe(201);
  createdUsers.push((await response.json()).id);

  await signinPage.goToSignInPage();
  await signinPage.signInAccount(newUser.email, `${newUser.password}x`);

  await expect(signinPage.getErrorMsg()).toContainText(
    "Invalid email or password",
  );
});

test("User cannot login with an unregistered email", async ({
  userDataGen,
  signinPage,
}) => {
  const unregisteredUser = userDataGen.generateUser();

  await signinPage.goToSignInPage();
  await signinPage.signInAccount(
    unregisteredUser.email,
    unregisteredUser.password,
  );

  await expect(signinPage.getErrorMsg()).toContainText(
    "Invalid email or password",
  );
});
