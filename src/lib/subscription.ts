function isProbablyBase64(value: string) {
  const normalized = value.trim();
  return (
    normalized.length > 0 &&
    normalized.length % 4 === 0 &&
    /^[A-Za-z0-9+/=\r\n]+$/.test(normalized)
  );
}

function withRemark(config: string, remark: string) {
  const hashIndex = config.indexOf("#");
  const encodedRemark = encodeURIComponent(remark);

  if (hashIndex === -1) {
    return `${config}#${encodedRemark}`;
  }

  return `${config.slice(0, hashIndex + 1)}${encodedRemark}`;
}

export function personalizeSubscription(raw: string, username: string) {
  const remark = `BPB - ${username}`;

  if (!isProbablyBase64(raw)) {
    return raw
      .split(/\r?\n/)
      .map((line) => (line.includes("://") ? withRemark(line, remark) : line))
      .join("\n");
  }

  try {
    const decoded = Buffer.from(raw.trim(), "base64").toString("utf8");
    const personalized = decoded
      .split(/\r?\n/)
      .map((line) => (line.includes("://") ? withRemark(line, remark) : line))
      .join("\n");

    return Buffer.from(personalized, "utf8").toString("base64");
  } catch {
    return raw;
  }
}

export function bpbUrlWithApp(app: string | null) {
  const baseUrl = process.env.BPB_SUB_URL;

  if (!baseUrl) {
    throw new Error("BPB_SUB_URL is not configured");
  }

  const url = new URL(baseUrl);

  if (app) {
    url.searchParams.set("app", app);
  }

  return url;
}
