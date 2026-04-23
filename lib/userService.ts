import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc, arrayUnion, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

// ─── Sign Up ──────────────────────────────────────────────────────────────────
export async function signUp(name: string, email: string, password: string): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });

  // Create user document in Firestore
  await setDoc(doc(db, "users", credential.user.uid), {
    name,
    email,
    createdAt: serverTimestamp(),
    plan: "starter",
  });

  return credential.user;
}

// ─── Sign In ──────────────────────────────────────────────────────────────────
export async function signIn(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

// ─── Sign Out ─────────────────────────────────────────────────────────────────
export async function logOut(): Promise<void> {
  await signOut(auth);
}

// ─── Save Strategy ────────────────────────────────────────────────────────────
export async function saveStrategy(
  userId: string,
  answers: Record<number, string>,
  strategy: Record<string, unknown>
): Promise<void> {
  await setDoc(doc(db, "strategies", userId), {
    answers,
    strategy,
    updatedAt: serverTimestamp(),
  });
}

// ─── Load Strategy ────────────────────────────────────────────────────────────
export async function loadStrategy(
  userId: string
): Promise<{ answers: Record<number, string>; strategy: Record<string, unknown> } | null> {
  const snap = await getDoc(doc(db, "strategies", userId));
  if (!snap.exists()) return null;
  return snap.data() as { answers: Record<number, string>; strategy: Record<string, unknown> };
}

// ─── Save Connection ──────────────────────────────────────────────────────────
export async function saveConnection(
  userId: string,
  connection: { platform: string; credentials: Record<string, string> }
): Promise<void> {
  await setDoc(doc(db, "connections", userId), {
    ...connection,
    updatedAt: serverTimestamp(),
  });
}

// ─── Load Connection ──────────────────────────────────────────────────────────
export async function loadConnection(
  userId: string
): Promise<{ platform: string; credentials: Record<string, string> } | null> {
  const snap = await getDoc(doc(db, "connections", userId));
  if (!snap.exists()) return null;
  const data = snap.data();
  return { platform: data.platform as string, credentials: data.credentials as Record<string, string> };
}

// ─── Save Published Page ──────────────────────────────────────────────────────
export async function savePublishedPage(
  userId: string,
  page: { tier: string; title: string; url: string; slug: string; publishedAt: string }
): Promise<void> {
  await updateDoc(doc(db, "strategies", userId), {
    publishedPages: arrayUnion(page),
  });
}

// ─── Load Published Pages ─────────────────────────────────────────────────────
export async function loadPublishedPages(
  userId: string
): Promise<Array<{ tier: string; title: string; url: string; slug: string; publishedAt: string }>> {
  const snap = await getDoc(doc(db, "strategies", userId));
  if (!snap.exists()) return [];
  return (snap.data().publishedPages as Array<{ tier: string; title: string; url: string; slug: string; publishedAt: string }>) || [];
}

// ─── Get User Plan ─────────────────────────────────────────────────────────────
export async function getUserPlan(userId: string): Promise<string> {
  const snap = await getDoc(doc(db, "users", userId));
  if (!snap.exists()) return "starter";
  return (snap.data().plan as string) || "starter";
}
