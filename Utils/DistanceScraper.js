// @ts-check

// Imports
import InputClearer from "./InputClearer.js";

/**
 * @param {import("puppeteer").Browser} browser 
 * @param {{city: String, neighborhood: String, street: String, distance: Number}[]} listignsArr
 * The objct is wrong, I know, but I will not slap the entire object in here.
 */

// Exports the distance scraper
export default async function DistanceScraper(browser, listignsArr) {
    // Maps page start block
    const MapsPage = await browser.newPage();
    try {
        await Promise.all([
            MapsPage.goto(`https://www.google.com/maps/dir///@-58.8040002,-12.3285873,3z/
                    data=!4m2!4m1!3e2?entry=ttu&g_ep=EgoyMDI2MDcxOS4wIKXMDSoASAFQAw%3D%3D`, {waitUntil: 'domcontentloaded'}),
            MapsPage.waitForNavigation()
        ]);
    } catch (error) {
        console.log("Maps nao ta carregando");
        return;
    }

    for (let i = 0; i < listignsArr.length; i++) {
        // Checks if there is a adress to begin with
        if (!listignsArr[i].city) {
            continue;
        }
        
        // Do not like this block of code. To big and to boring, I wanted something better, but could not think of something
        let rawAdress = listignsArr[i].city;
        let comaLastIndex = rawAdress.lastIndexOf(',');
        listignsArr[i].city = rawAdress.slice(comaLastIndex + 1).trim();
        let processedAdress = rawAdress.slice(0, comaLastIndex).trim();
        comaLastIndex = processedAdress.lastIndexOf(',');
        listignsArr[i].neighborhood = processedAdress.slice(comaLastIndex + 1).trim();
        listignsArr[i].street = processedAdress.slice(0, comaLastIndex);
        if (rawAdress.includes('Localização aproximada')) {
            // @ts-ignore
            listignsArr[i].street = null
            rawAdress.replace('Endereço Indisponível', '');
        }

        // Adress filling block
        /**
         * in theory, it is possible to use the evaluation comand to do the filling, and just use
         * the puppeteer comands for the clicking, But, to garantee that the maps site will acept
         * the inputs, I think that emulating a real person trough the puppeteer native comands
         * is better.
         */
        await MapsPage.waitForSelector('input[aria-label*="artida"]', {timeout: 1000});
        await InputClearer(MapsPage, 'input[aria-label*="artida"]');
        await MapsPage.type('input[aria-label*="artida"]', rawAdress);
        await InputClearer(MapsPage, 'input[aria-label*="estino"]');
        await MapsPage.type('input[aria-label*="estino"]', `Centro, ${listignsArr[i].city}`);
        await MapsPage.keyboard.press('Enter');
        
        // Getting the distance block
        try {
            await MapsPage.waitForSelector('.MespJc', {timeout: 10000});
        } catch (error) {
            console.log("Distancia nao encontrada");
            continue;
        }
        let rawDistance = await MapsPage.evaluate(/**@return {String}*/() => {
            // @ts-ignore
            return (document.querySelector('.MespJc'))?.querySelector('[class*="fontBodyMedium"]')?.innerText.trim();
        });

        // Distance processing block.
        /**
         * This block is needed istead of just processing the distance direcly
         * on to the Objct.distance bc I need to garantee that the raw distance
         * is in km.
         */
        if (rawDistance) {
            if (rawDistance.includes('km')) {
                rawDistance = (rawDistance.replace(/[^\d,. ]/g, '').trim()).replace(',', '.');
                listignsArr[i].distance = parseFloat(rawDistance);
                continue;
            }
            else{
                rawDistance = (rawDistance.replace(/[^\d,. ]/g, '').trim()).replace(',', '.');
                listignsArr[i].distance = parseFloat(rawDistance)/1000;
                continue;            
            }
        }
        else{
            continue;
        }
    }
}