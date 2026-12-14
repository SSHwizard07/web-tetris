import { expect, test } from "@playwright/test";

test("plays a game and keeps its result in the current profile", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Имя игрока").fill("Тестовый игрок");
  await page.getByRole("button", { name: "Войти в игру" }).click();
  await page.getByRole("button", { name: "Начать игру" }).first().click();
  await expect(page.getByText("Игра идёт", { exact: true })).toBeVisible();

  const gameOver = page.getByRole("dialog", { name: "Игра окончена" });
  for (let drop = 0; drop < 20 && !(await gameOver.isVisible()); drop += 1) {
    await page.keyboard.press("Space");
  }
  await expect(gameOver).toBeVisible();

  await page.reload();
  const emptyHistory = page.getByText("Завершённые партии появятся здесь.");
  await expect(page.getByText("Последние игры")).toBeVisible();
  const savedGames = page.getByText(/^\d+ лин\.$/);
  await expect(savedGames).toHaveCount(1);
  await expect(savedGames).toBeVisible();
  await expect(emptyHistory).toHaveCount(0);

  await page.getByRole("button", { name: "Выйти из профиля" }).click();
  await page.getByLabel("Имя игрока").fill("Другой игрок");
  await page.getByRole("button", { name: "Войти в игру" }).click();
  await expect(emptyHistory).toBeVisible();
});

test("rejects a one-character name and accepts an ordinary profile name", async ({ page }) => {
  await page.goto("/");
  const name = page.getByLabel("Имя игрока");
  const signIn = page.getByRole("button", { name: "Войти в игру" });

  await name.fill("А");
  await signIn.click();
  await expect(page.getByRole("alert")).toHaveText("Введите не менее 2 символов");

  await name.fill("constructor");
  await signIn.click();
  await expect(page.getByText("constructor", { exact: true })).toBeVisible();
  await expect(page.getByText("Поле готово")).toBeVisible();
});
