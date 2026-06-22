import { Page } from '@playwright/test';

export class AppPage {
  constructor(private page: Page) {}

  async navigateTo() {
    await this.page.goto('/');
  }

  async getParagraphText() {
    return this.page.locator('app-root h1').textContent();
  }
}
