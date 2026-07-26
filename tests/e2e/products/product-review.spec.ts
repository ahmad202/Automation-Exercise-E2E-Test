import { test, expect } from '../../fixtures/test.fixture';
import { uniqueEmail } from '../../utils/test-data';

/**
 * The review form is handled entirely in the browser — the submit handler ends
 * in `return false`, so nothing reaches the server. It reveals a confirmation
 * for two seconds, then hides it again and clears the fields. Both halves of
 * that behaviour are asserted; the confirmation is checked immediately after
 * submitting, because waiting on anything else first would miss the window.
 */
test.describe('Product reviews', () => {
  test('should accept a review and confirm it @smoke', async ({ productDetailPage }) => {
    await productDetailPage.goto(1);

    await expect(productDetailPage.writeReviewTab).toBeVisible();

    await productDetailPage.submitReview({
      name: 'AE Tester',
      email: uniqueEmail('reviewer'),
      text: 'Submitted by the automated end-to-end suite.',
    });

    await expect(productDetailPage.reviewSuccess).toBeVisible();
  });

  test('should clear the review form once the confirmation disappears', async ({
    productDetailPage,
  }) => {
    await productDetailPage.goto(2);

    await productDetailPage.submitReview({
      name: 'AE Tester',
      email: uniqueEmail('reviewer'),
      text: 'This text should be cleared automatically.',
    });

    await expect(productDetailPage.reviewSuccess).toBeVisible();

    // The app hides the confirmation and resets the fields after ~2s.
    await expect(productDetailPage.reviewSuccess).toBeHidden();
    await productDetailPage.expectReviewFormReset();
  });
});
