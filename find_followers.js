(() => {
    const baseUrl = "https://instagram.com";
    const scrapedUsers = new Map(); // Using Map to store username: url pairs uniquely

    console.log("🚀 Scraper started. Scroll through the followers list now...");
    console.log("Type 'stopScraping()' in the console when you are finished.");

    const interval = setInterval(() => {
        const links = Array.from(document.querySelectorAll('div[role="dialog"] a[href^="/"]'))
            .filter(a => a.textContent.trim().length > 0 && !a.textContent.includes('\n'));

        links.forEach(a => {
            const username = a.textContent.trim();
            const url = baseUrl + a.getAttribute("href").split("?")[0];
            if (!scrapedUsers.has(username)) {
                scrapedUsers.set(username, url);
                console.log(`✅ Scraped: ${username} (Total: ${scrapedUsers.size})`);
            }
        });
    }, 1000); // Scrapes every 1 second

    // Function to stop and download
    window.stopScraping = () => {
        clearInterval(interval);
        const users = Array.from(scrapedUsers.entries()).map(([username, url]) => ({ username, url }));
        
        const csvHeader = "Username,URL\n";
        const csvBody = users.map(u => `"${u.username}","${u.url}"`).join("\n");
        const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvHeader + csvBody);

        const downloadLink = document.createElement("a");
        downloadLink.setAttribute("href", csvContent);
        downloadLink.setAttribute("download", `instagram_scraped_${users.length}_users.csv`);
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        
        console.log(`💾 Downloaded ${users.length} users.`);
    };
})();