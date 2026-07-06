import fetch from "node-fetch";

async function check() {
  const ticker = "GC=F";
  try {
    const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1m&range=1d`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
      }
    });
    if (response.ok) {
      const json: any = await response.json();
      console.log(JSON.stringify(json?.chart?.result?.[0]?.meta, null, 2));
    } else {
      console.log("Error status:", response.status);
    }
  } catch (err: any) {
    console.log("Error:", err.message);
  }
}

check();
