import { LocalAuthService } from "@/services/localAuth";
import { clearMockStorage } from "@/services/__mocks__/async-storage";

describe("LocalAuthService", () => {
  let auth: LocalAuthService;

  beforeEach(() => {
    clearMockStorage();
    auth = new LocalAuthService();
  });

  it("starts without an authenticated session", async () => {
    await expect(auth.loadSession()).resolves.toBeNull();
  });

  it("creates a demo account and reloads its session", async () => {
    const user = await auth.signUp(" Demo@Example.com ", "not-stored", "Demo User");
    expect(user.email).toBe("demo@example.com");
    expect(user.displayName).toBe("Demo User");
    await expect(auth.loadSession()).resolves.toEqual(user);
  });

  it("requires an existing demo account for sign-in", async () => {
    await expect(auth.signIn("demo@example.com", "password")).rejects.toThrow("Sign up first");
    await auth.signUp("demo@example.com", "password");
    await expect(auth.signIn("DEMO@example.com", "another-password")).resolves.toMatchObject({
      email: "demo@example.com",
    });
  });

  it("keeps the demo account available after sign-out", async () => {
    const user = await auth.signUp("demo@example.com", "password");
    await auth.signOut();
    await expect(auth.loadSession()).resolves.toBeNull();
    await expect(auth.signIn(user.email, "password")).resolves.toEqual(user);
  });

  it("validates email and password input", async () => {
    await expect(auth.signUp("not-an-email", "password")).rejects.toThrow("valid email");
    await expect(auth.signUp("demo@example.com", "   ")).rejects.toThrow("password");
  });

  it("supports an explicit guest session", async () => {
    await auth.continueAsGuest();
    await expect(auth.loadSession()).resolves.toBeNull();
  });
});
