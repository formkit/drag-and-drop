import { expect, test } from "@playwright/test";

test("ignores an external drop onto a sortable list", async ({ page }) => {
  await page.goto("http://localhost:3001/sort");
  const list = page.locator("#test");
  await expect(list.locator("#Apple")).toHaveAttribute("draggable", "true");

  const result = await list.evaluate((parent) => {
    const errors: string[] = [];
    const recordError = (event: ErrorEvent) => errors.push(event.message);
    const dataTransfer = new DataTransfer();
    dataTransfer.setData("text/plain", "External text");
    const options = { bubbles: true, cancelable: true, dataTransfer };
    const dragover = new DragEvent("dragover", options);

    window.addEventListener("error", recordError);
    try {
      parent.dispatchEvent(new DragEvent("dragenter", options));
      parent.dispatchEvent(dragover);
      parent.dispatchEvent(new DragEvent("drop", options));
    } finally {
      window.removeEventListener("error", recordError);
    }

    return { errors, dragoverWasHandled: dragover.defaultPrevented };
  });

  expect(result).toEqual({ errors: [], dragoverWasHandled: true });
  await expect(page.locator("#sort_values")).toHaveText("Apple Banana Orange");
});
