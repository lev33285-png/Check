const http = require("http");

const PORT = process.env.PORT || 3000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, corsHeaders);
    return res.end();
  }

  const reqUrl = new URL(req.url, `http://${req.headers.host}`);
  const username = (reqUrl.searchParams.get("username") || "").trim().toLowerCase();

  if (!username) {
    res.writeHead(400, { ...corsHeaders, "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, message: "Proxy running. Pass ?username=..." }));
  }

  try {
    const discordRes = await fetch(
      "https://discord.com/api/v9/unique-username/username-attempt-unauthed",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username }),
      }
    );

    const data = await discordRes.json();

    res.writeHead(discordRes.status, {
      ...corsHeaders,
      "Content-Type": "application/json",
    });
    res.end(
      JSON.stringify({
        username,
        available: data.taken === false,
        taken: data.taken,
        raw: data,
      })
    );
  } catch (err) {
    res.writeHead(500, { ...corsHeaders, "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: err.message || "Server error" }));
  }
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
