import {
  S3Client,
  ListObjectsV2Command,
  HeadBucketCommand,
} from "@aws-sdk/client-s3";

const ACCOUNT_ID = "";
const BUCKET = "";
const ACCESS_KEY_ID = "";
const SECRET_ACCESS_KEY = "";

const client = new S3Client({
  region: "auto",
  endpoint: `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: ACCESS_KEY_ID,
    secretAccessKey: SECRET_ACCESS_KEY,
  },
});

async function testConnection() {
  console.log("Testing R2 connection...");
  console.log(`Endpoint: https://${ACCOUNT_ID}.r2.cloudflarestorage.com`);
  console.log(`Bucket: ${BUCKET}\n`);

  // Test 1: Check bucket exists / is accessible
  try {
    await client.send(new HeadBucketCommand({ Bucket: BUCKET }));
    console.log("✓ Bucket access confirmed");
  } catch (err) {
    console.error("✗ Bucket check failed:", err.message);
    process.exit(1);
  }

  // Test 2: List objects
  try {
    const response = await client.send(
      new ListObjectsV2Command({
        Bucket: BUCKET,
        MaxKeys: 10,
      }),
    );
    const count = response.KeyCount ?? 0;
    console.log(
      `✓ ListObjects succeeded — ${count} object(s) returned (max 10)`,
    );
    if (response.Contents?.length) {
      console.log("\nFirst objects:");
      for (const obj of response.Contents) {
        console.log(`  - ${obj.Key} (${obj.Size} bytes)`);
      }
    }
    if (response.IsTruncated) {
      console.log(`  ... and more (bucket has more than 10 objects)`);
    }
  } catch (err) {
    console.error("✗ ListObjects failed:", err.message);
    process.exit(1);
  }

  console.log("\nAll checks passed — credentials are valid.");
}

testConnection();
