import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

/**
 * Fetches live 30-day & 14-day Zone Edge traffic AND R2 bucket storage/operations
 * using Cloudflare's GraphQL Analytics API.
 * Requires CF_API_TOKEN env var (never committed to repo).
 */

const CF_GRAPHQL_URL = "https://api.cloudflare.com/client/v4/graphql";

const ZONE_ANALYTICS_QUERY = `
query ZoneAnalytics($zoneTag: string!, $since: Date!, $until: Date!) {
  viewer {
    zones(filter: { zoneTag: $zoneTag }) {
      httpRequests1dGroups(
        limit: 31
        filter: { date_geq: $since, date_leq: $until }
        orderBy: [date_ASC]
      ) {
        dimensions {
          date
        }
        sum {
          requests
          cachedRequests
          bytes
        }
        uniq {
          uniques
        }
      }
    }
  }
}
`;

const R2_ANALYTICS_QUERY = `
query R2BucketAnalytics($accountTag: string!, $bucketName: string!, $since: Time!, $until: Time!) {
  viewer {
    accounts(filter: { accountTag: $accountTag }) {
      r2StorageAdaptiveGroups(
        limit: 5
        filter: { bucketName: $bucketName, datetime_geq: $since, datetime_leq: $until }
        orderBy: [datetime_DESC]
      ) {
        max {
          payloadSize
          metadataSize
          objectCount
        }
        dimensions {
          datetime
        }
      }
      r2OperationsAdaptiveGroups(
        limit: 30
        filter: { bucketName: $bucketName, datetime_geq: $since, datetime_leq: $until }
      ) {
        sum {
          requests
        }
        dimensions {
          actionType
        }
      }
    }
  }
}
`;

async function fetchZoneMetadata({ zoneId, domain, token }) {
  const url = zoneId
    ? `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(zoneId)}`
    : `https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(domain)}`;

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  });
  if (!res.ok) {
    throw new Error(`Cloudflare zone lookup HTTP ${res.status}`);
  }
  const json = await res.json();
  const zone = Array.isArray(json?.result) ? json.result[0] : json?.result;
  return {
    zoneId: zone?.id || zoneId || null,
    zoneName: zone?.name || domain || null,
    accountId: zone?.account?.id || null
  };
}

async function fetchAccountId(token) {
  const res = await fetch("https://api.cloudflare.com/client/v4/accounts?per_page=5", {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json?.result?.[0]?.id || null;
}

function logCfWarning(message) {
  console.warn(`[cloudflare] ${message}`);
  if (process.env.GITHUB_ACTIONS === "true") {
    console.log(`::warning title=Cloudflare Analytics Sync::${message}`);
  }
}

async function runGraphql(query, variables, token) {
  const res = await fetch(CF_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ query, variables })
  });
  if (!res.ok) {
    throw new Error(`Cloudflare GraphQL HTTP ${res.status}`);
  }
  const json = await res.json();
  if (Array.isArray(json.errors) && json.errors.length > 0) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  return json.data;
}

/**
 * Fetches Cloudflare Zone + R2 GraphQL analytics and merges them into `config.production`.
 */
export async function syncWithCloudflare(config) {
  const production = config.production;
  if (!production) return config;

  const token = process.env.CF_API_TOKEN?.trim();
  const configuredZoneId = process.env.CF_ZONE_ID?.trim() || production.zoneId?.trim();
  let accountId = process.env.CF_ACCOUNT_ID?.trim() || production.accountId?.trim() || null;

  if (!token) {
    logCfWarning("Skipping live GraphQL fetch: CF_API_TOKEN env/secret is not set.");
    return config;
  }

  try {
    let zoneId = configuredZoneId || null;
    try {
      const meta = await fetchZoneMetadata({
        zoneId: configuredZoneId,
        domain: production.domain,
        token
      });
      zoneId = meta.zoneId || zoneId;
      accountId = accountId || meta.accountId;
    } catch (metaErr) {
      if (!zoneId) {
        throw metaErr;
      }
      console.warn(`[cloudflare] Zone metadata lookup skipped (${metaErr.message}); using configured Zone ID.`);
    }

    if (!accountId && production.r2Bucket?.trim()) {
      try {
        accountId = await fetchAccountId(token);
      } catch {
        // Ignore account lookup failure; R2 query will skip cleanly if accountId stays null.
      }
    }

    if (!zoneId) {
      throw new Error(`Could not resolve Zone ID for ${production.domain}`);
    }

    const untilDate = new Date();
    const sinceDate = new Date(untilDate);
    sinceDate.setUTCDate(sinceDate.getUTCDate() - 29);

    const zoneData = await runGraphql(
      ZONE_ANALYTICS_QUERY,
      {
        zoneTag: zoneId,
        since: sinceDate.toISOString().slice(0, 10),
        until: untilDate.toISOString().slice(0, 10)
      },
      token
    );

    const groups = zoneData?.viewer?.zones?.[0]?.httpRequests1dGroups;
    if (!Array.isArray(groups) || groups.length === 0) {
      throw new Error("No httpRequests1dGroups returned for zone");
    }

    let totalRequests = 0;
    let totalCached = 0;
    let totalBytes = 0;
    let totalUniques = 0;

    for (const day of groups) {
      totalRequests += Number(day?.sum?.requests || 0);
      totalCached += Number(day?.sum?.cachedRequests || 0);
      totalBytes += Number(day?.sum?.bytes || 0);
      totalUniques += Number(day?.uniq?.uniques || 0);
    }

    const cacheHitPct = totalRequests > 0
      ? `${((totalCached / totalRequests) * 100).toFixed(1)}%`
      : "0%";
    const last14 = groups.slice(-14).map((d) => Number(d?.sum?.requests || 0));

    let r2Metrics = production.r2Metrics;
    const bucketName = production.r2Bucket?.trim();
    if (accountId && bucketName) {
      try {
        const r2Data = await runGraphql(
          R2_ANALYTICS_QUERY,
          {
            accountTag: accountId,
            bucketName,
            since: sinceDate.toISOString(),
            until: untilDate.toISOString()
          },
          token
        );
        const accountNode = r2Data?.viewer?.accounts?.[0];
        const latestStorage = accountNode?.r2StorageAdaptiveGroups?.[0]?.max;
        const ops = accountNode?.r2OperationsAdaptiveGroups || [];

        const opsByType = new Map(
          ops.map((row) => [row?.dimensions?.actionType, Number(row?.sum?.requests || 0)])
        );
        const reads = opsByType.get("GetObject") || 0;
        const uploads = (opsByType.get("PutObject") || 0) + (opsByType.get("CompleteMultipartUpload") || 0);

        if (latestStorage) {
          r2Metrics = {
            objects: formatCompact(latestStorage.objectCount || 0),
            storage: formatBytes(latestStorage.payloadSize || 0),
            reads30d: formatCompact(reads),
            uploads30d: formatCompact(uploads)
          };
        }
      } catch (r2Err) {
        console.warn(`[cloudflare] R2 GraphQL fetch skipped (${r2Err.message}).`);
      }
    }

    console.log(
      `[cloudflare] Synced ${production.domain || "zone"}: ${formatCompact(totalRequests)} reqs, ${formatBytes(totalBytes)}, ${cacheHitPct} cache` +
      (r2Metrics?.objects && r2Metrics.objects !== "--" ? ` | R2(${bucketName}): ${r2Metrics.objects} objs, ${r2Metrics.storage}` : "")
    );

    return {
      ...config,
      production: {
        ...production,
        liveSynced: true,
        lastSynced: untilDate.toISOString().slice(0, 10),
        metrics: {
          requests30d: formatCompact(totalRequests),
          visitors30d: formatCompact(totalUniques),
          bandwidth30d: formatBytes(totalBytes),
          cacheHitRate: cacheHitPct
        },
        r2Metrics,
        dailyRequests: last14.length > 0 ? last14 : production.dailyRequests
      }
    };
  } catch (err) {
    logCfWarning(`GraphQL fetch failed (${err.message}). Keeping existing values.`);
    return config;
  }
}

export function formatCompact(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value ?? "0");
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

export function formatBytes(bytes) {
  const b = Number(bytes);
  if (!Number.isFinite(b) || b <= 0) return "0 MB";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let val = b;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val >= 100 ? Math.round(val) : val.toFixed(1).replace(/\.0$/, "")} ${units[idx]}`;
}
