// @ts-check

/**
 * @param {import("puppeteer").Page} page 
 * @param {String} selector 
 */

// This facilitates and decreases the lenght of the script
export default async function InputClearer(page, selector){
    await page.click(selector);
    await Promise.all([
        page.keyboard.down('Control'),
        page.keyboard.press('A')
    ]);
    await page.keyboard.up('Control');
    await page.keyboard.press('Backspace');
}