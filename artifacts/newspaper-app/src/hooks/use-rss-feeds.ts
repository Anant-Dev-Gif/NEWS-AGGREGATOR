import { useState, useEffect } from "react";

export type FeedItem = {
  title: string;
  pubDate: string;
  link: string;
  description: string;
  content: string;
};

export type FeedData = {
  status: string;
  feed: { title: string; link: string; image: string };
  items: FeedItem[];
};

export type NewspaperConfig = {
  id: string;
  name: string;
  rssUrl: string;
  color: string;
  logoText: string;
};

export const NEWSPAPERS: NewspaperConfig[] = [
  {
    id: "the-hindu",
    name: "The Hindu",
    rssUrl: "https://www.thehindu.com/feeder/default.rss",
    color: "#D32F2F",
    logoText: "TH"
  },
  {
    id: "indian-express",
    name: "The Indian Express",
    rssUrl: "https://indianexpress.com/feed/",
    color: "#1565C0",
    logoText: "IE"
  },
  {
    id: "times-of-india",
    name: "The Times of India",
    rssUrl: "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
    color: "#E64A19",
    logoText: "TOI"
  },
  {
    id: "hindustan-times",
    name: "Hindustan Times",
    rssUrl: "https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml",
    color: "#2E7D32",
    logoText: "HT"
  },
  {
    id: "ndtv",
    name: "NDTV",
    rssUrl: "https://feeds.feedburner.com/NDTV-LatestNews",
    color: "#C62828",
    logoText: "ND"
  },
  {
    id: "mint",
    name: "Mint",
    rssUrl: "https://www.livemint.com/rss/news",
    color: "#00695C",
    logoText: "MI"
  },
  {
    id: "economic-times",
    name: "Economic Times",
    rssUrl: "https://economictimes.indiatimes.com/rssfeedstopstories.cms",
    color: "#4527A0",
    logoText: "ET"
  },
  {
    id: "deccan-herald",
    name: "Deccan Herald",
    rssUrl: "https://www.deccanherald.com/feed",
    color: "#BF360C",
    logoText: "DH"
  },
  {
    id: "india-today",
    name: "India Today",
    rssUrl: "https://www.indiatoday.in/rss/1206514",
    color: "#283593",
    logoText: "IT"
  },
  {
    id: "the-week",
    name: "The Week",
    rssUrl: "https://www.theweek.in/news/india.rss",
    color: "#6A1B9A",
    logoText: "TW"
  }
];

export type FeedState = {
  data: FeedData | null;
  loading: boolean;
  error: string | null;
};

export function useRssFeeds() {
  const [feeds, setFeeds] = useState<Record<string, FeedState>>(() => {
    const initial: Record<string, FeedState> = {};
    NEWSPAPERS.forEach(n => {
      initial[n.id] = { data: null, loading: true, error: null };
    });
    return initial;
  });

  useEffect(() => {
    let isMounted = true;

    async function fetchAll() {
      const fetchFeed = async (paper: NewspaperConfig) => {
        try {
          const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(paper.rssUrl)}`);
          if (!res.ok) throw new Error("Failed to fetch");
          const data = await res.json();
          if (data.status !== "ok") throw new Error("Invalid RSS feed");
          
          if (isMounted) {
            setFeeds(prev => ({ ...prev, [paper.id]: { data, loading: false, error: null } }));
          }
        } catch (error) {
          if (isMounted) {
            setFeeds(prev => ({ ...prev, [paper.id]: { data: null, loading: false, error: error instanceof Error ? error.message : "Error loading feed" } }));
          }
        }
      };

      await Promise.all(NEWSPAPERS.map(fetchFeed));
    }

    fetchAll();

    return () => {
      isMounted = false;
    };
  }, []);

  return { feeds };
}
