// @ts-check

// Imports
import SheetGenerator from "../Utils/SheetMaker.js";
import DistanceScraper from "../Utils/DistanceScraper.js";
import ListingScraper from "./ListingScraper.js";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";

export default async function SearchScraperI(/**@type {String}*/Link) {
        
    // Configs
    //const testUrl = "https://www.imovelweb.com.br/apartamentos-venda-jundiai-sp-50-200-m2-90-200-m2-util-200000-400000-reales.html"
    puppeteer.use(StealthPlugin());
    const BrowserConfigs = {
        headless: false,
        args: [
            '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        ]
    }

    // Browser start
    const Browser = await puppeteer.launch(BrowserConfigs);

    // Page
    const SearchPage = (await Browser.pages())[0];

    // Navigation Awaits
    await Promise.all([
        SearchPage.goto(Link),
        SearchPage.waitForNavigation({timeout: 50000})
    ]);

    // Tittle, Quantity and Listings links 
    /**@type {String} */
    const Tittle = await SearchPage.evaluate(/**@return {String} */() =>  {
        // @ts-ignore
        return document.querySelector('h1').textContent;
    });
    const Quantity = Number(Tittle.slice(0, 2).trim());
    /**@type {String[]} */
    const ListingsLinks = [];
    console.log(Tittle);

    // Fill the ListingLinks
    while (ListingsLinks.length < Quantity && ListingsLinks.length < 100) {
        const Links = await SearchPage.evaluate(/**@return {String[]} */() => {
            // @ts-ignore
            return Array.from(document.querySelectorAll('div[data-to-posting]')).map(element => element.getAttribute('data-to-posting'));
        });
        for (let i = 0; i < Links.length && i < Quantity; i++) {
            ListingsLinks.push(Links[i]);
            if (ListingsLinks.length === Quantity) {
                break;
            }
        }
        // This F##ing break is because the blody site lies on the quantity shown in the tittle >:@
        if (!await SearchPage.$(".paging-module__icon-arrow-next")) {
            break;
        }
        else{
            await Promise.all([
                SearchPage.click(".paging-module__icon-arrow-next"),
                SearchPage.waitForNavigation()
            ]);
        }
    }
    // Result block
    const ScrapedList = await ListingScraper(Browser, ListingsLinks);
    // @ts-ignore
    await DistanceScraper(Browser, ScrapedList);
    await Browser.close();
    console.log(SheetGenerator(ScrapedList));
}