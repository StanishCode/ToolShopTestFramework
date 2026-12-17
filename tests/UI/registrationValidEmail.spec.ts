import { test, expect } from "../../fixtures";

//TODO: look into parameterization
test("user can register with a valid email", async ({ registerPage }) => {
  await registerPage.gotoRegisterPage();

  //valid emails with "@" and domain
  await registerPage.enterEmail("email@example.com");
  await registerPage.clickRegisterBtn();
  await expect(registerPage.getEmailErrorMsg()).toBeHidden();

  await registerPage.enterEmail("email@example.net");
  await registerPage.clickRegisterBtn();
  await expect(registerPage.getEmailErrorMsg()).toBeHidden();

  await registerPage.enterEmail("email@example.org");
  await registerPage.clickRegisterBtn();
  await expect(registerPage.getEmailErrorMsg()).toBeHidden();

  await registerPage.enterEmail("email@example.edu");
  await registerPage.clickRegisterBtn();
  await expect(registerPage.getEmailErrorMsg()).toBeHidden();
});
