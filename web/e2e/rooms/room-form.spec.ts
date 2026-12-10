// Browser tests for the room form: runs the "Manual test checklist" from docs/features/room-form/plan.md

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const APP_URL = "http://localhost:5173";
const RENT_REQUIRED = "Monthly rent is required and must be greater than 0.";
const RENT_WHOLE = "Monthly rent must be a whole number.";
const NUMBER_REQUIRED = "Room number is required.";
const NUMBER_INVALID = "Room number may contain only letters and digits.";

/**
 * Fills the room form and submits it with the "Add room" button.
 * @param page - Playwright page.
 * @param roomNumber - Text for the room number input.
 * @param monthlyRent - Text for the monthly rent input.
 * @param isRented - Whether to tick the rented checkbox.
 */
async function submitRoomForm(
  page: Page,
  roomNumber: string,
  monthlyRent: string,
  isRented = false,
) {
  await page.getByLabel("Room number").fill(roomNumber);
  await page.getByLabel("Monthly rent").fill(monthlyRent);
  if (isRented) {
    await page.getByLabel("Rented").check();
  }
  await page.getByRole("button", { name: "Add room" }).click();
}

/**
 * Returns a locator for all room cards in the list.
 * @param page - Playwright page.
 */
function roomCards(page: Page) {
  return page.locator(".room-card");
}

test.beforeEach(async ({ page }) => {
  await page.goto(APP_URL);
});

test.describe("Room number errors", () => {
  test("empty room number shows required error and adds nothing", async ({ page }) => {
    await submitRoomForm(page, "", "500");
    await expect(page.getByText(NUMBER_REQUIRED)).toBeVisible();
    await expect(roomCards(page)).toHaveCount(3);
  });

  test("only spaces shows required error", async ({ page }) => {
    await submitRoomForm(page, "   ", "500");
    await expect(page.getByText(NUMBER_REQUIRED)).toBeVisible();
  });

  for (const badNumber of ["101 A", "101-A", "P.101"]) {
    test(`"${badNumber}" shows invalid character error`, async ({ page }) => {
      await submitRoomForm(page, badNumber, "500");
      await expect(page.getByText(NUMBER_INVALID)).toBeVisible();
    });
  }

  test("existing room 101 shows duplicate error", async ({ page }) => {
    await submitRoomForm(page, "101", "500");
    await expect(page.getByText("Room 101 already exists.")).toBeVisible();
  });

  test("' 101 ' with spaces shows duplicate error", async ({ page }) => {
    await submitRoomForm(page, " 101 ", "500");
    await expect(page.getByText("Room 101 already exists.")).toBeVisible();
  });

  test("104a after adding 104A shows duplicate error (case-insensitive)", async ({ page }) => {
    await submitRoomForm(page, "104A", "700");
    await submitRoomForm(page, "104a", "700");
    await expect(page.getByText("Room 104a already exists.")).toBeVisible();
  });

  test("'101!' shows only the invalid character error", async ({ page }) => {
    await submitRoomForm(page, "101!", "500");
    await expect(page.getByText(NUMBER_INVALID)).toBeVisible();
    await expect(page.getByText(/already exists/)).toHaveCount(0);
  });
});

test.describe("Monthly rent errors", () => {
  const cases: [string, string][] = [
    ["", RENT_REQUIRED],
    ["0", RENT_REQUIRED],
    ["-100", RENT_REQUIRED],
    ["500.5", RENT_WHOLE],
    ["-0.5", RENT_REQUIRED],
  ];
  for (const [rent, message] of cases) {
    test(`rent "${rent}" shows "${message}"`, async ({ page }) => {
      await submitRoomForm(page, "201", rent);
      await expect(page.getByText(message)).toBeVisible();
      await expect(page.locator("p.text-red-600")).toHaveCount(1);
    });
  }

  for (const typed of ["e", "-"]) {
    test(`rent typed as "${typed}" is treated as empty`, async ({ page }) => {
      await page.getByLabel("Room number").fill("201");
      await page.getByLabel("Monthly rent").pressSequentially(typed);
      await page.getByRole("button", { name: "Add room" }).click();
      await expect(page.getByText(RENT_REQUIRED)).toBeVisible();
    });
  }
});

test.describe("Both inputs and form state on error", () => {
  test("empty form shows both errors at the same time", async ({ page }) => {
    await page.getByRole("button", { name: "Add room" }).click();
    await expect(page.getByText(NUMBER_REQUIRED)).toBeVisible();
    await expect(page.getByText(RENT_REQUIRED)).toBeVisible();
  });

  test("on error the typed values stay and the list does not change", async ({ page }) => {
    await submitRoomForm(page, "101", "500.5");
    await expect(page.getByLabel("Room number")).toHaveValue("101");
    await expect(page.getByLabel("Monthly rent")).toHaveValue("500.5");
    await expect(roomCards(page)).toHaveCount(3);
  });

  test("Enter works like the button and the page never reloads", async ({ page }) => {
    // A marker on window disappears if the page reloads
    await page.evaluate(() => {
      (window as unknown as { noReloadMarker: boolean }).noReloadMarker = true;
    });
    await page.getByLabel("Room number").fill("101");
    await page.getByLabel("Room number").press("Enter");
    await expect(page.getByText("Room 101 already exists.")).toBeVisible();
    await page.getByRole("button", { name: "Add room" }).click();
    await expect(page.getByText("Room 101 already exists.")).toBeVisible();
    const marker = await page.evaluate(
      () => (window as unknown as { noReloadMarker?: boolean }).noReloadMarker,
    );
    expect(marker).toBe(true);
  });

  test("form uses noValidate and inputs have no browser rules", async ({ page }) => {
    await expect(page.locator("form")).toHaveAttribute("novalidate", "");
    await expect(page.locator("input[required], input[min], input[pattern]")).toHaveCount(0);
  });
});

test.describe("Clearing messages", () => {
  test("editing an input clears only its own error; submit shows errors again", async ({ page }) => {
    await page.getByRole("button", { name: "Add room" }).click();
    await page.getByLabel("Room number").fill("2");
    await expect(page.getByText(NUMBER_REQUIRED)).toHaveCount(0);
    await expect(page.getByText(RENT_REQUIRED)).toBeVisible();

    await page.getByLabel("Monthly rent").fill("5");
    await expect(page.getByText(RENT_REQUIRED)).toHaveCount(0);

    await page.getByLabel("Room number").fill("");
    await page.getByLabel("Monthly rent").fill("");
    await page.getByRole("button", { name: "Add room" }).click();
    await expect(page.getByText(NUMBER_REQUIRED)).toBeVisible();
    await expect(page.getByText(RENT_REQUIRED)).toBeVisible();
  });
});

test.describe("Successful add", () => {
  test("' 104A ', 700, rented is added at the end, trimmed, and the form is cleared", async ({ page }) => {
    await submitRoomForm(page, " 104A ", "700", true);
    const lastCard = roomCards(page).last();
    await expect(roomCards(page)).toHaveCount(4);
    await expect(lastCard.getByRole("heading")).toHaveText("Room 104A");
    await expect(lastCard).toContainText("Rented");
    await expect(lastCard).toContainText("$700");

    await expect(page.getByLabel("Room number")).toHaveValue("");
    await expect(page.getByLabel("Monthly rent")).toHaveValue("");
    await expect(page.getByLabel("Rented")).not.toBeChecked();
  });

  test("success popup shows and closes by itself after about 5 seconds", async ({ page }) => {
    await submitRoomForm(page, "104A", "700");
    const popup = page.getByRole("status");
    await expect(popup).toHaveText("Room 104A added.");
    await page.waitForTimeout(4000);
    await expect(popup).toBeVisible();
    await expect(popup).toBeHidden({ timeout: 2500 });
  });

  test("editing any input (only ticking the checkbox) closes the popup right away", async ({ page }) => {
    await submitRoomForm(page, "104A", "700");
    await expect(page.getByRole("status")).toBeVisible();
    await page.getByLabel("Rented").check();
    await expect(page.getByRole("status")).toBeHidden({ timeout: 500 });
  });

  test("second popup stays the full 5 seconds when two rooms are added fast", async ({ page }) => {
    await submitRoomForm(page, "104A", "700");
    await page.waitForTimeout(3000);
    await submitRoomForm(page, "105", "700");
    const popup = page.getByRole("status");
    await expect(popup).toHaveText("Room 105 added.");
    // 4 s after the second add = 7 s after the first; the old timer would have closed it at 5 s
    await page.waitForTimeout(4000);
    await expect(popup).toBeVisible();
    await expect(popup).toBeHidden({ timeout: 2500 });
  });

  test("reloading the page removes the new rooms", async ({ page }) => {
    await submitRoomForm(page, "104A", "700");
    await expect(roomCards(page)).toHaveCount(4);
    await page.reload();
    await expect(roomCards(page)).toHaveCount(3);
    await expect(roomCards(page).getByRole("heading")).toHaveText([
      "Room 101",
      "Room 102",
      "Room 103",
    ]);
  });
});
