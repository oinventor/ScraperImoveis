// @ts-check

// Imports
import { DistanceScraper } from "../Utils/DistanceScraper.js";
import AditionalsCheck from "../Utils/AditionalsCheck.js";

/**@returns {Promise<Object[]>} */
export default async function ListingScraper(/** @type {import("puppeteer").Browser} */ browser, /** @type {String[]} */ Links){

    /**@type {Object[]} */
    const Listings = [];

    const ListingsPage = await browser.newPage();
    for (let i = 0; i < Links.length; i++) {
        const Link = `https://www.imovelweb.com.br${Links[i]}`;
        await Promise.all([
            ListingsPage.goto(Link),
            ListingsPage.waitForNavigation()
        ]);

        /**@type {string} */
        const description = await ListingsPage.evaluate(() => {
            return document.querySelector('div[class*="description-module"]')?.textContent ?? "null";
        });

        const ListingObj = await ListingsPage.evaluate((Link) => {
            return {
                advertiser: {v: document.querySelector('h3[data-qa]')?.textContent, l: Link},
                phoneNumber: null,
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
                city: null,
                neighborhood: null,
                street: null,
                distance: null
            }

        }, Link);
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