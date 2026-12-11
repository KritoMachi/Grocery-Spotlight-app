import { friendlyAuthError } from "@/services/authErrors";

describe("friendlyAuthError", () => {
  it("turns a known Firebase code into plain words", () => {
    const msg = friendlyAuthError({ code: "auth/email-already-in-use" });
    expect(msg).toBe("An account already exists for that email.");
  });

  it("explains a closed Google window", () => {
    const msg = friendlyAuthError({ code: "auth/popup-closed-by-user" });
    expect(msg).toBe("Google sign-in was cancelled.");
  });

  it("gives a safe message for anything unknown", () => {
    expect(friendlyAuthError(new Error("boom"))).toBe("Something went wrong. Try again.");
    expect(friendlyAuthError({ code: "auth/brand-new-code" })).toBe("Something went wrong. Try again.");
  });
});
