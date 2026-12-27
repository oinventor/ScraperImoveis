// @ts-check

/**
 * 
 * @param {String} checkFor 
 * @param {String} inside 
 * @param {import("puppeteer").Page} page 
 * @param {String} description 
 * @returns {Promise<number>}
 */

export default async function AditionalsCheck(checkFor, inside, page, description) {
    const ElementsTXT = await page.evaluate(/**@return {String[]}*/() => {
        //@ts-ignore
        return document.querySelectorAll(inside)?.forEach(element => {
            /**@type {String[]} */
            const ElementsTXT = [];
            ElementsTXT.push(element.textContent);
            return ElementsTXT;
        });
    });
    if(ElementsTXT?.includes(checkFor)){
        return 1;
    }
    else{
        return Number(description.includes(checkFor));
    }
}