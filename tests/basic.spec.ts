import { expect, test } from "@playwright/test";

test.describe("SIACE E2E Core & Security Flows", () => {
  test("homepage has correct title", async ({ page }) => {
    await page.goto("http://localhost:3000");
    await expect(page).toHaveTitle(/SIAC-ES/);
  });

  test("health endpoint is publicly reachable for container probes", async ({ request }) => {
    const res = await request.get("http://localhost:3000/api/health");
    expect(res.status()).toBe(200);
    const json = await res.json();
    expect(json).toEqual({ status: "ok" });
  });

  test("login page is accessible", async ({ page }) => {
    await page.goto("http://localhost:3000/login");
    await expect(page.locator("h1")).toContainText("Iniciar Sesión");
  });

  test("register page is publicly accessible and exposes IES/IU invite code field", async ({ page }) => {
    await page.goto("http://localhost:3000/register");
    await expect(page.locator("input[name='codigoInvitacion']")).toBeVisible();
  });

  test("protected routes redirect anonymous visitors to /login", async ({ page }) => {
    await page.goto("http://localhost:3000/superadmin/instituciones");
    await expect(page).toHaveURL(/\/login/);

    await page.goto("http://localhost:3000/docencia/raps");
    await expect(page).toHaveURL(/\/login/);
  });
});
