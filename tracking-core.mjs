const PRODUCTIVE_DOMAINS = [
    "github.com", "stackoverflow.com", "docs.google.com", 
    "notion.so", "figma.com", "code.visualstudio.com",
    "developer.mozilla.org", "chat.openai.com", "coursera.org",
    "udemy.com", "khanacademy.org", "edx.org", "codecademy.com",
    "leetcode.com", "hackerrank.com", "freecodecamp.org",
    "w3schools.com", "medium.com", "dev.to", "gitlab.com",
    "bitbucket.org", "atlassian.com", "trello.com", "asana.com"
];

const DISTRACTING_DOMAINS = [
    "youtube.com", "netflix.com", "facebook.com", "twitter.com",
    "instagram.com", "tiktok.com", "reddit.com", "twitch.tv",
    "pinterest.com", "tumblr.com", "9gag.com", "buzzfeed.com",
    "dailymotion.com", "vimeo.com", "imdb.com", "rottentomatoes.com"
];


export function getDomain(url) {
    try {
        const parsed = new URL(url);
        return ['http:', 'https:'].includes(parsed.protocol)
            ? parsed.hostname.toLowerCase().replace(/^www\./, '') : null;
    } catch { return null; }
}
export function classify(domain) {
    const matches = list => list.some(d => domain === d || domain.endsWith('.' + d));
    return matches(PRODUCTIVE_DOMAINS) ? 2 : matches(DISTRACTING_DOMAINS) ? 0 : 1;
}
export function elapsedSeconds(start, end) {
    // A long gap usually indicates sleep, shutdown, or a missed checkpoint.
    return Math.max(0, Math.min(90, Math.floor((end - start) / 1000)));
}
export function dateKey(timestamp) {
    const d = new Date(timestamp);
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
export function previousDateKey(timestamp) {
    const d = new Date(timestamp);
    d.setDate(d.getDate()-1);
    return dateKey(d);
}
