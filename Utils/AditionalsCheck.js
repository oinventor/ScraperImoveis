// @ts-check

/**
 * 
 * @param {String} checkFor 
 * @param {String} queryString 
 * @param {import("puppeteer").Page} page 
 * @param {String} description 
 * @returns {Promise<number>}
 */

// This facilitates and decreases the lenght of the script
export default async function AditionalsCheck(checkFor, queryString, page, description) {
    const ElementsTXT = await page.evaluate(/**@return {String[]}*/(queryString) => {
        //@ts-ignore
        return document.querySelectorAll(queryString)?.forEach(element => {
            /**@type {String[]} */
            const ElementsTXT = [];
            ElementsTXT.push(element.textContent.toLowerCase());
            return ElementsTXT;
        });
    }, queryString);
    if(ElementsTXT?.includes(checkFor.toLowerCase())){
        return 1;
    }
    else{
        return Number((description.toLowerCase()).includes(checkFor.toLowerCase()));
    }
}