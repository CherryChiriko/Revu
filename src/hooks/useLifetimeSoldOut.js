import { useEffect, useState } from "react";
import { supabase } from "../utils/supabaseClient";

// The limit lives in sql/lifetime_limit_migration.sql. revu-website uses this hook too.
export async function isLifetimeSoldOut() {
  const { data, error } = await supabase.rpc("lifetime_available");
  if (error) throw error;
  return data === false;
}

// Only for display: if the check fails Lifetime stays listed, and checkout checks again.
export function useLifetimeSoldOut(enabled = true) {
  const [soldOut, setSoldOut] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    isLifetimeSoldOut()
      .then(setSoldOut)
      .catch((err) => console.error("Checking Lifetime stock failed:", err));
  }, [enabled]);
  return soldOut;
}
