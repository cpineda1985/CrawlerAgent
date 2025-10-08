//example of a special dynamic plugin with an explicit interaction.
module.exports = {
    id: 'scrapethissite_dynamic',
    mode: 'dynamic',

    async run(page, { url, args, logger }) {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        //example interaction: type and submit 
        if (args?.search && await page.$('input[name="q"]')) {
            await page.type('input[name="q"]', args.search, { delay: 25 });
            if (await page.$('button[type="submit"]')) {
                await page.click('button[type="submit"]');
            }
            await page.waitForTimeout(400);
        }
        //wait for results area if exists 
        if (await page.$('.results')) await page.waitForSelector('.results', { timeout: 15000 });

        //example result mapping (adjust to real DOM)
        const items = await page.$$eval('.result, .team, .row, .table tbody tr', rows => rows.map(r => ({
            title: r.querySelector('h3, h4, a, td')?.textContent?.trim() ?? '',
            url: r.querySelector('a')?.href ?? ''
        })));

        return items;
    }
};