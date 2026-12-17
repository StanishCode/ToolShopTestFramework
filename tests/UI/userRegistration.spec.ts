import { test, expect } from "../../fixtures";

test("User can register an account", async ({
  registerPage,
  page,
  userDataGen,
  createdUserEmails,
}) => {
  const newUser = userDataGen.generateUser();
  createdUserEmails.push(newUser.email);

  await registerPage.gotoRegisterPage();
  await registerPage.submitRegistrationForm(newUser);

  await expect(page).toHaveURL(/auth\/login/);
});
