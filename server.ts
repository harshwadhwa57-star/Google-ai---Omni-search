import express from "express";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import * as cheerio from "cheerio";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to fetch and parse URL content
  app.post("/api/fetch-url", async (req, res) => {
    try {
      const { url } = req.body;
      
      if (!url) {
        return res.status(400).json({ error: "URL is required" });
      }

      // Validate URL
      try {
        new URL(url);
      } catch (e) {
        return res.status(400).json({ error: "Invalid URL format" });
      }

      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 10000
      });

      const html = response.data;
      const $ = cheerio.load(html);

      // Remove scripts, styles, and comments to clean up the content
      $('script').remove();
      $('style').remove();
      $('noscript').remove();
      $('iframe').remove();

      // Extract relevant content
      const title = $('title').text().trim();
      const metaDescription = $('meta[name="description"]').attr('content') || '';
      const h1 = $('h1').map((_, el) => $(el).text().trim()).get();
      const h2 = $('h2').map((_, el) => $(el).text().trim()).get();
      
      // Get main body text (simplified)
      const bodyText = $('body').text().replace(/\s+/g, ' ').trim();
      
      // Limit body text to avoid token limits if it's massive, 
      // though Gemini 1.5 Pro can handle a lot. 
      // Let's keep a reasonable amount, say first 50k chars which is plenty for an audit.
      const truncatedBody = bodyText.slice(0, 50000);

      res.json({
        url,
        title,
        metaDescription,
        headings: { h1, h2 },
        content: truncatedBody,
        rawHtml: html.slice(0, 50000) // Optional: send some raw HTML if structure analysis is needed
      });

    } catch (error: any) {
      console.error("Error fetching URL:", error.message);
      res.status(500).json({ error: "Failed to fetch URL content. The site might block bots or have CORS restrictions." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static file serving would go here (handled by the container usually, but good to have)
    app.use(express.static('dist'));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
