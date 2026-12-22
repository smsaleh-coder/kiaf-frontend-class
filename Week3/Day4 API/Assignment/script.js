const quoteText = document.getElementById("quote")
const authorName = document.getElementById("author")
const container = document.getElementById("container")

getQuote()

async function getQuote() {
    try {
        const data = await fetch("https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/public/quotes/quote/random")
        if (!data.ok) {
            throw new Error(`Request failed with status ${data.status}`)
        }

        const result = await data.json()
        const quote = result.data.content
        const author = result.data.author

        quoteText.innerText = `"${quote}"`;
        authorName.innerText = `- ${author}`;
    } catch (error) {
        quoteText.innerText = "Unable to load a quote. Please try again.";
        authorName.innerText = "";
        console.error("Could not load a quote:", error);
    }
}

let quoteInterval = setInterval(getQuote, 5000)

container.addEventListener("mouseenter", () => {
    clearInterval(quoteInterval)
})

container.addEventListener("mouseleave", () => {
    quoteInterval = setInterval(getQuote, 5000)
})
