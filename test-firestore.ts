/*
import { getFirestore } from "firebase-admin/firestore";
import admin from "firebase-admin";

admin.initializeApp({ projectId: "gen-lang-client-0985837666" });

const db = getFirestore(admin.app(), 'ai-studio-46595b76-1166-4c92-9954-3f539e11b5fb');

async function test() {
  try {
    const res = await db.collection('users').limit(1).get();
    console.log("Success! Found docs:", res.docs.length);
  } catch (e: any) {
    console.error("FAIL:", e.message);
  }
}
test();
*/
