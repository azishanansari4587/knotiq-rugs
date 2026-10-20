// Cloudinary Auto-Optimization Upload Preset Setup
// Run: node --env-file=.env setup-preset.js

const cloudinary = require("cloudinary").v2;

const cloudName = process.env.NEW_CLOUD_NAME || process.env.CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.NEW_API_KEY || process.env.API_KEY;
const apiSecret = process.env.NEW_API_SECRET || process.env.API_SECRET;
const presetName = process.env.PRESET_NAME || "splendid_preset"; // Matches existing CldUploadWidget in code
const isUnsigned = process.env.UNSIGNED !== "false"; // Default true for browser CldUploadWidget

if (!cloudName || !apiKey || !apiSecret) {
  console.error("Missing Cloudinary credentials in .env (NEW_CLOUD_NAME/CLOUD_NAME, NEW_API_KEY/API_KEY, NEW_API_SECRET/API_SECRET)");
  process.exit(1);
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

async function main() {
  console.log(`Setting up upload preset '${presetName}' for cloud: ${cloudName} (Unsigned: ${isUnsigned})...`);

  try {
    const res = await cloudinary.api.create_upload_preset({
      name: presetName,
      unsigned: isUnsigned,
      unique_filename: true,
      use_filename: true,
      overwrite: false,
      folder: "KnotiqRugs/products", // New uploads automatically go into KnotiqRugs/products/
      // Pre-process & limit before storing
      transformation: [
        { width: 1600, height: 1600, crop: "limit", quality: "auto:good" }
      ],
      allowed_formats: "jpg,jpeg,png,webp,avif",
    });
    console.log(`\nPreset created successfully: ${res.name}`);
    console.log(`- Folder: KnotiqRugs/products/`);
    console.log(`- Mode: ${isUnsigned ? 'Unsigned (ready for browser CldUploadWidget)' : 'Signed'}`);
    console.log(`- Transformation: max 1600x1600 limit, quality: auto:good`);
  } catch (err) {
    if (err.message && err.message.includes("already exists")) {
      console.log(`Preset '${presetName}' already exists. Updating it with optimal settings...`);
      const res = await cloudinary.api.update_upload_preset(presetName, {
        unsigned: isUnsigned,
        unique_filename: true,
        use_filename: true,
        overwrite: false,
        folder: "KnotiqRugs/products",
        transformation: [
          { width: 1600, height: 1600, crop: "limit", quality: "auto:good" }
        ],
        allowed_formats: "jpg,jpeg,png,webp,avif",
      });
      console.log(`\nPreset updated successfully: ${res.name || presetName}`);
    } else {
      throw err;
    }
  }
}

main().catch((e) => {
  console.error("Error creating preset:", e.message || e);
  process.exit(1);
});
