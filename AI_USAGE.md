# AI_USAGE.md

## Context

AI assistance was used during the development of the CrawlerAgent project to streamline setup, structure the architecture, and debug specific issues within the dynamic plugin.

---

## Prompts Used
### 1
Analyze this document, list the details, and then help me prepare the prompt(use the template inspired by the guide so it is effective). If you have any questions, let me know. Stop if you see it as necessary.

### 2. Project blueprint and architecture

> **Role:**
> Act as a senior backend architect specializing in web scraping systems and technical assessment preparation.
>
> **Context:**
> I'm preparing for a 3-hour coding assessment to build a production-grade web crawler. I need help with the system structure, dependencies, and documentation organization - NOT full code implementation.
>
> **Instruction:**
> Provide a comprehensive project blueprint focusing on:
>
> * Project structure and directory layout
> * Dependency analysis for the chosen stack
> * Documentation templates for README.md, NOTES.md, and AI_USAGE.md
> * Configuration patterns for the plugin system
> * Logging and error handling architecture
> * Scheduler design with concurrency limits
>
> **Constraints:**
>
> * No full code - only suggest small code samples to illustrate patterns
> * Focus on organization and documentation
> * Cover all mandatory deliverables structure
> * Include setup and run instructions template
> * Address anti-bot tactics implementation approach
> * Provide time management strategy for 3-hour limit
>
> **Goal:**
> Create a well-organized project foundation that demonstrates senior-level architectural thinking, clean separation of concerns, and comprehensive documentation - enabling me to efficiently implement the crawler within the time constraint.

---

### 3. Project setup and guidance

> help me installing dependencies that will help the project:

### 4. puppeteer doubt

>why will we use puppeteer?, this needs a recent nodejs version

### 5. suggest pages to scrap

>give me internet pages that meet the criteria for this assesment, remember static and dynamic pages


### 6. dynamic site troubleshooting
>i have this class that it is not fetching dynamic data, analyze it watch deficiencies and give me best practices, it is giving this error stack that i am ataching on this txt file

since puppetter was not working or fetching data just giving me errors i gave the full stack wich i am sharing and gave the full class to help me fix it
    2025-10-07T19:56:07.144Z [Storage] INFO: Saved to outputs\results.json
    2025-10-07T19:56:07.309Z [Scheduler] INFO: Processing task-2 -> https://www.scrapethissite.com/
    2025-10-07T19:56:07.310Z [Core] INFO: Plugin[scrapethissite-dynamic] (browser) attempt
    [scrapethissite] retry 1 in 931ms: page.$x is not a function
    [scrapethissite] retry 2 in 1307ms: page.$x is not a function
    2025-10-07T19:56:11.923Z [Core] WARN: Browser retry 1 in 830ms: page.$x is not a function
    2025-10-07T19:56:12.756Z [Core] INFO: Plugin[scrapethissite-dynamic] (browser) attempt
    [scrapethissite] retry 1 in 683ms: page.$x is not a function
    [scrapethissite] retry 2 in 1772ms: page.$x is not a function
    2025-10-07T19:56:17.163Z [Core] WARN: Browser retry 2 in 1903ms: page.$x is not a function
    2025-10-07T19:56:19.078Z [Core] INFO: Plugin[scrapethissite-dynamic] (browser) attempt
    [scrapethissite] retry 1 in 661ms: page.$x is not a function
    [scrapethissite] retry 2 in 1609ms: page.$x is not a function
    2025-10-07T19:56:23.072Z [Scheduler] WARN: Task task-2 failed: page.$x is not a function
    2025-10-07T19:56:23.073Z [Storage] INFO: Saved to outputs\results.json
    2025-10-07T19:56:23.229Z [Scheduler] INFO: All tasks completed.
    2025-10-07T19:56:23.230Z [CLI] INFO: Crawler finished.

### 7. documentation and styling
>
for the docs, analyze what i will give you, and help me styling and give an order that makes sense, the readme must have a how to run the project and the expected result, notes must include a Why this stack vs alternatives” remember I used node over python for learning curve, and environment set up(mention that I use vsCode over other tools its easier to develop debug and get or install dependencies), I have been using node recently so it made sense and “How to add a new site in 5 steps”. Also the assestment states Architecture docs >1–2 pages won’t be read. So please try to get to the point dont over extend

### 8. readme.md organization
>would you give a well organize readme file do it in a canvas so it does not lose format

### 9. notes.md creation and organization
>now do the same for notes, give it to me in a canvas an consider the information I gave you

### 10. ai_usage.md organize and styling
>now give me the ai_usage.md keep my text the prompts and the text must not be change, only organize and give style

---
