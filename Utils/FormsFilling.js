// @ts-check

/**
 * @param {import('puppeteer').Page} page 
 * @param {String[]} selector 
 */

// This facilitates and decreases the lenght of the script
export default async function PhoneInputing(page, selector) {
    await page.waitForSelector(selector[0]);
    await page.type(selector[0], "anteDigimon@gmail.com");
    await page.type(selector[1], "Ante Digimon");
    await page.type(selector[2], "11999999999");
    await page.click(selector[3]);
}