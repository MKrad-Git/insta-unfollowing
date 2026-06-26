(() => {
  const BASE_URL = "https://www.instagram.com";
  const scrapedUsers = new Map();
  const filename = prompt("Name this export:", "instagram-export") || "instagram-export";

  const getFollowerLinks = () =>
    Array.from(document.querySelectorAll('div[role="dialog"] a[href^="/"]'))
      .filter(a => {
        const text = a.textContent.trim();
        return text.length > 0 && !text.includes("\n");
      });

  const scrapeVisible = () => {
    getFollowerLinks().forEach(a => {
      const username = a.textContent.trim();
      const url = BASE_URL + a.getAttribute("href").split("?")[0];
      if (!scrapedUsers.has(username)) {
        scrapedUsers.set(username, url);
        console.log(`${scrapedUsers.size}. ${username}`);
      }
    });
  };

  const downloadCSV = () => {
    const rows = Array.from(scrapedUsers.entries())
      .map(([username, url]) => `"${username}","${url}"`)
      .join("\n");
    const csv = "data:text/csv;charset=utf-8," + encodeURIComponent("Username,URL\n" + rows);

    const link = document.createElement("a");
    link.setAttribute("href", csv);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  window.stopScraping = () => {
    clearInterval(interval);
    downloadCSV();
  };

  const interval = setInterval(scrapeVisible, 1000);
})();