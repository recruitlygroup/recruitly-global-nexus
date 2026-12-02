// Optional email notification via Web3Forms. The access key is public by design: restrict it to your domain in the
// Web3Forms dashboard. Leads are already saved in Supabase before this runs, so a failure here never loses one.
const W3F_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined;

export const notifyTeam = async (fromName: string, payload: Record<string, string>) => {
  if (!W3F_KEY) return;
  try {
    await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: W3F_KEY, from_name: fromName, botcheck: "", ...payload }),
    });
  } catch { /* notification is best-effort */ }
};
