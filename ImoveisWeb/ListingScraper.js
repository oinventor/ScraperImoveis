// @ts-check

// Imports
import AditionalsCheck from "../Utils/AditionalsCheck.js";
import FormsFilling from "../Utils/FormsFilling.js";

export default async function ListingScraper(/** @type {import("puppeteer").Browser} */ browser, /** @type {String[]} */ Links){
    // Starting the page block
    const Listings = [];
    const ListingsPage = await browser.newPage();
    for (let i = 0; i < Links.length; i++) {
        const Link = `https://www.imovelweb.com.br${Links[i]}`;
        try {
            await Promise.all([
                ListingsPage.goto(Link, {waitUntil: 'domcontentloaded'}),
                ListingsPage.waitForNavigation()
            ]);
        } catch (error) {
            console.log("Pagina nao carregou");
            continue;
        }
        // This whole block is to click the tell btn, and fill the forms
        try {
            await ListingsPage.waitForSelector('#getPublisherData', {timeout: 5000});
            await (await ListingsPage.$('#getPublisherData'))?.scrollIntoView();
            await ListingsPage.click('#getPublisherData');
            await FormsFilling(ListingsPage, ['#input-emailInput', '#input-nameInput', '#input-phoneInput', 'button[data-qa="send-softlogin-form"]']);
            await ListingsPage.waitForSelector('button[class*="phonesStyles-module]', {timeout: 5000});
        } catch (error) {
            console.log("Nao foi possivel pegar o telefone");
        }
        // Content filling block
        /**@type {string} */
        const description = await ListingsPage.evaluate(() => {
            return document.querySelector('div[class*="description-module"]')?.textContent ?? "null";
        });
        const ListingObj = await ListingsPage.evaluate((Link) => {
            return {
                advertiser: {v: document.querySelector('h3[data-qa]')?.textContent, l: { Target: Link }},
                phoneNumber: document.querySelector('button[class*="phonesStyles-module]')?.textContent,
                totalPrice: Number(document.querySelector('.price-value')?.textContent.replace(/\D/g, "")),
                usableArea: Number(document.querySelector('.icon-scubierta')?.parentElement?.innerText.replace(/\D/g, "")),
                totalArea: Number(document.querySelector('.icon-stotal')?.parentElement?.innerText.replace(/\D/g, "")),
                bedrooms: Number(document.querySelector('.icon-dormitorio')?.parentElement?.innerText.replace(/\D/g, "")),
                bathrooms: Number(document.querySelector('.icon-bano')?.parentElement?.innerText.replace(/\D/g, "")),
                parkingSpaces: Number(document.querySelector('.icon-cochera')?.parentElement?.innerText.replace(/\D/g, "")),
                suites: Number(document.querySelector('.icon-toilete')?.parentElement?.innerText.replace(/\D/g, "")),
                balcony: 0,
                gourmetBalcony: 0,
                barbecue: 0,
                pool: 0,
                elevator: 0,
                hasCondominium: 0,
                corner: 0,
                city: document.querySelector('div[class*=section-location-property] h4')?.textContent,
                neighborhood: null,
                street: null,
                distance: null
            }

        }, Link);
        // Aditionals filling block.
        /**
         * I realized that I could do this all on a single .evaluate, but I did not, gonna need to change later
         */
        await AditionalsCheck("aranda", 'span[class*="generalFeaturesProperty"]', ListingsPage, description) === 1 ? ListingObj.balcony = 1 : 
        ListingObj.balcony = await AditionalsCheck("acada", 'span[class*="generalFeaturesProperty"]', ListingsPage, description);
        await AditionalsCheck("acada gourmet", 'span[class*="generalFeaturesProperty"]', ListingsPage, description) === 1 ? ListingObj.gourmetBalcony = 1 : 
        ListingObj.gourmetBalcony = await AditionalsCheck("acada gourmet", 'span[class*="generalFeaturesProperty"]', ListingsPage, description);

        ListingObj.gourmetBalcony = await AditionalsCheck("ourmet", 'span[class*="generalFeaturesProperty"]', ListingsPage, description);
        ListingObj.barbecue = await AditionalsCheck("hurras", 'span[class*="generalFeaturesProperty"]', ListingsPage, description);
        ListingObj.pool = await AditionalsCheck("iscina", 'span[class*="generalFeaturesProperty"]', ListingsPage, description);
        ListingObj.elevator = await AditionalsCheck("levador", 'span[class*="generalFeaturesProperty"]', ListingsPage, description);
        ListingObj.corner = await AditionalsCheck("squina", 'span[class*="generalFeaturesProperty"]', ListingsPage, description);
        
        Listings.push(ListingObj);
    }
    return Listings;
}