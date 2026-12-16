import { test, expect } from "../../fixtures";

test("users cannot access admin API paths", async ({
  userAPI,
  userDataGen,
  createdUsers,
}) => {
  const newUser = userDataGen.generateUser();
  const response = await userAPI.createUser(newUser);
  expect(response.status()).toBe(201);

  const { id } = await response.json();
  createdUsers.push(id);

  const { access_token, statusCode } = await userAPI.loginUser({
    email: newUser.email,
    password: newUser.password,
  });
  expect(statusCode).toBe(200);

  const deletionResponse = await userAPI.deleteUser(id, access_token);
  expect(deletionResponse.status()).toBe(403);
});
