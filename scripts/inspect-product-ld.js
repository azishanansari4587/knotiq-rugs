const http = require("http");

http.get("http://localhost:3000/product/verdana-medallion-botanical-rug", (res) => {
  let d = "";
  res.on("data", (c) => (d += c));
  res.on("end", () => {
    const scripts = [...d.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    console.log("Found JSON-LD scripts:", scripts.length);
    scripts.forEach((s, idx) => {
      try {
        const json = JSON.parse(s[1]);
        console.log(`\n--- Script ${idx + 1} ---`);
        if (json["@graph"]) {
          console.log("Graph items:", json["@graph"].map((x) => x["@type"]));
          const prod = json["@graph"].find((x) => x["@type"] === "Product");
          if (prod) {
            console.log("Product Name:", prod.name);
            console.log("Product Brand:", prod.brand?.name);
            console.log("Product Material:", prod.material);
            console.log("Product Offers Price:", prod.offers?.price);
            console.log("Product Return Policy:", prod.offers?.hasMerchantReturnPolicy?.merchantReturnDays, "days");
          }
        } else {
          console.log("Type:", json["@type"]);
        }
      } catch (err) {
        console.error("Error parsing script", idx, err);
      }
    });
  });
});
