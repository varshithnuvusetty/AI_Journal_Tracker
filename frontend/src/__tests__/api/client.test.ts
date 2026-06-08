import { clearToken, setToken, getToken } from "../../api/client";

test("stores and clears token", () => {
  setToken("abc");
  expect(getToken()).toBe("abc");
  clearToken();
  expect(getToken()).toBeNull();
});
