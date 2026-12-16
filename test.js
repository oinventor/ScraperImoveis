import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";

puppeteer.use(StealthPlugin());

const BROWSERCONFIGS = {

    headless: false,
    args: ['--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36']
}

const browser = await puppeteer.launch(BROWSERCONFIGS);
const newPage = await browser.newPage();

await Promise.all([
    newPage.goto("https://www.chavesnamao.com.br/imovel/apartamento-a-venda-3-quartos-com-garagem-sp-jundiai-parque-residencial-eloy-chaves-100m2-RS673000/id-49918438/"),
    newPage.waitForNavigation(),
]);

await newPage.waitForSelector('button[title="Telefone"] b', {timeout: 5000});
await new Promise((resolve) => setTimeout(resolve, 5000));
await newPage.click('button[title="Telefone"] b');
