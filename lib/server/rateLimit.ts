import "server-only";
import { adminDb } from "./firebaseAdmin";
import { HttpError } from "./http";

const DAY_MS = 24 * 60 * 60 * 1000;

const LIMITS = {
  strategy: { max: 1, message: "You've already generated a strategy in the last 24 hours. Please wait before regenerating." },
  page: { max: 20, message: "You've reached the limit of 20 generated pages in 24 hours." },
  outbound: { max: 100, message: "Too many connection or publishing requests today. Please try again later." },
} as const;

/**
 * Takes one use from the user's limit. It is stored in Firestore, so it survives restarts and is
 * shared by all server instances. The use is taken before the work starts, so parallel requests
 * cannot pass the limit. Call the returned function to give it back if the work fails.
 */
export async function takeQuota(userId: string, kind: keyof typeof LIMITS): Promise<() => Promise<void>> {
  const db = adminDb();
  const ref = db.collection("usage").doc(`${userId}_${kind}`);
  const { max, message } = LIMITS[kind];
  const now = Date.now();

  await db.runTransaction(async (tx) => {
    const uses = ((await tx.get(ref)).data()?.uses ?? []) as number[];
    const recent = uses.filter((t) => now - t < DAY_MS);
    if (recent.length >= max) throw new HttpError(429, message);
    tx.set(ref, { uses: [...recent, now] });
  });

  return async () => {
    try {
      await db.runTransaction(async (tx) => {
        const uses = ((await tx.get(ref)).data()?.uses ?? []) as number[];
        const i = uses.indexOf(now);
        if (i >= 0) tx.set(ref, { uses: uses.filter((_, j) => j !== i) });
      });
    } catch (err) {
      console.error("Could not give back quota", err);
    }
  };
}
