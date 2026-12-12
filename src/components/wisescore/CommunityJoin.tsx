// Shown under the WiseScore result: join the free country WhatsApp community (when one exists) and the Recruitly updates channel.
import { MessageCircle, Users, Megaphone } from "lucide-react";
import { Link } from "react-router-dom";
import { STUDY_COUNTRIES } from "@/data/studyCountries";
import { track } from "@/lib/track";

// Recruitly Group updates: a WhatsApp *Channel* (one-way, followers stay anonymous).
export const RECRUITLY_UPDATES_URL = "https://whatsapp.com/channel/0029VbCpEQOJENy0G0XOex1r";

const linkCls = "inline-flex items-center justify-center gap-2 rounded-md bg-green-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-green-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";

export const CommunityJoin = ({ destination, destLabel }: { destination: string; destLabel: string }) => {
  const country = STUDY_COUNTRIES.find((c) => c.name.toLowerCase() === destination.toLowerCase());
  const group = country?.community;
  return (
    <section aria-labelledby="ws-community" className="mt-10 rounded-3xl border border-green-600/30 bg-green-50 p-6 print:hidden">
      <h2 id="ws-community" className="text-xl font-extrabold text-green-950">Keep going with free support</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {group && (
          <div className="rounded-2xl bg-white p-5">
            <p className="flex items-center gap-2 font-bold text-green-950"><Users className="h-5 w-5" aria-hidden /> {destLabel} student community</p>
            <p className="mt-1 text-sm text-green-950/80">Ask questions and get help with applications and visa steps from students and counsellors applying to {destLabel}.</p>
            <p className="mt-1 text-xs text-green-950/60">This is a group chat, so other members can see your phone number.</p>
            <a href={group.url} target="_blank" rel="noopener noreferrer" className={`${linkCls} mt-3`}
              onClick={() => track("wisescore_community_click", { country: destLabel })}>
              <MessageCircle className="h-4 w-4" aria-hidden /> Join the {destLabel} group<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        )}
        <div className="rounded-2xl bg-white p-5">
          <p className="flex items-center gap-2 font-bold text-green-950"><Megaphone className="h-5 w-5" aria-hidden /> Recruitly updates</p>
          <p className="mt-1 text-sm text-green-950/80">Deadlines, new universities, opportunities and warnings about scams, free. It is a one-way channel, so your number stays private.</p>
          <a href={RECRUITLY_UPDATES_URL} target="_blank" rel="noopener noreferrer" className={`${linkCls} mt-3`}
            onClick={() => track("wisescore_updates_click", { country: destLabel })}>
            <MessageCircle className="h-4 w-4" aria-hidden /> Follow Recruitly updates<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
      <p className="mt-4 text-sm text-green-950/80">Want a counsellor to check your profile, documents or statement of purpose? <Link to="/application-support" className="font-semibold underline" onClick={() => track("wisescore_support_click", { country: destLabel })}>See optional application support</Link>. You still apply yourself.</p>
    </section>
  );
};
