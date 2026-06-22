import { test, expect } from '@playwright/test';
import { AppPage } from './app.po';

test.describe('workspace-project App', () => {
  test('should display welcome message', async ({ page }) => {
    const appPage = new AppPage(page);
    await appPage.navigateTo();
    expect(await appPage.getParagraphText()).toContain('Welcome');
  });
});
