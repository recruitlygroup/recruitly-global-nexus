// Free Ausbildung application kit: CV, cover letter, photo, folder, interview. All text is original to Recruitly Group.
// Rules: no invented fees, results or employer claims. German sample sentences use [brackets] for the candidate's own true facts.
import type { PageSpec } from "@/components/blocks/spec";

export const APPLICATION_KIT_PAGES: Record<string, PageSpec> = {
  "ausbildung-application-kit": {
    seo: {
      title: "Ausbildung Application Kit: German CV, Cover Letter, Photo and Interview Guide",
      description: "Free guide for Nepali candidates applying for Ausbildung in Germany: how to write the Lebenslauf and Anschreiben, assemble the application folder, and answer the common interview questions honestly.",
    },
    hero: {
      eyebrow: "Free guide · Ausbildung in Germany",
      title: "Ausbildung application kit: CV, cover letter, photo and interview",
      lead: "A German employer decides in a few minutes whether to read on. This kit shows you what a complete application contains, how to write each part in your own words, and how to prepare for the interview. It is free, whether or not you take our classes.",
      primary: { label: "Book a free level check", to: "/learn/german#enquiry" },
      secondary: { label: "Chat with us on WhatsApp", href: "https://wa.me/9779743208282?text=" + encodeURIComponent("I read the Ausbildung application kit and want help to apply for Ausbildung in Germany.") },
      journey: { title: "Your application", steps: ["Read the posting", "CV", "Cover letter", "Folder as one PDF", "Video", "Interview"] },
    },
    stats: [
      { value: "Free", label: "Placement for workers, always" },
      { value: "A1 to B2", label: "German classes with an Ausbildung track" },
      { value: "B1 or B2", label: "German level employers usually ask for in Ausbildung" },
    ],
    notice: {
      tone: "info",
      title: "Use your own facts",
      body: "The German sentences below are patterns. Replace every [bracket] with something true about you and change the wording until it sounds like you. Employers notice copied letters, and a false statement can end an application or a later visa. Ask a German teacher to check your final text. This guide is general information and does not guarantee an interview, a training place or a visa.",
    },
    intro: {
      title: "What a complete German application contains",
      paragraphs: [
        "A full application (Bewerbung) has four parts in one PDF: a cover letter (Anschreiben), a tabular CV (Lebenslauf), your certificates (Zeugnisse and the German language certificate) and, if you have them, references from earlier work or internships. A photo is usually optional in Germany, so leave it out if you do not have a good one.",
        "Send one application per training place and write each cover letter for that company. A letter that could be sent to any employer is the most common reason applications are ignored.",
        "Candidates introduced by Recruitly Group also record a short German video. The video does not replace the written application. It helps the employer hear your German and see that you are real.",
      ],
      aside: {
        title: "Quick rules",
        items: ["One PDF, under a few MB", "File name: Nachname_Vorname_Bewerbung.pdf", "Every date matches your passport and certificates", "Never claim a German level you have not passed"],
      },
    },
    timeline: {
      title: "The steps in order",
      lead: "Allow a week for your first application and a day or two for each one after that.",
      steps: [
        { title: "Read the posting closely", body: "Write down the profession, the start date, the required school level and German level, and anything the employer asks you to include. Answer exactly what is asked.", icon: "search" },
        { title: "Write the tabular CV (Lebenslauf)", body: "One to two pages, most recent first, dates as month and year. Use the CV checklist below. Every line must be something you can prove or explain.", icon: "file" },
        {
          title: "Write the cover letter (Anschreiben)", body: "Keep it to one page, in five short parts. Patterns you can adapt:", icon: "mail",
          bullets: [
            "Subject line: \"Bewerbung um einen Ausbildungsplatz als [Beruf] ab [Monat Jahr]\"",
            "Greeting: \"Sehr geehrte Frau [Nachname],\" or, if you have no name, \"Sehr geehrte Damen und Herren,\"",
            "Opening: \"mit großem Interesse habe ich Ihre Anzeige auf [Portal] gelesen. Ich möchte in Ihrem Betrieb die Ausbildung zum/zur [Beruf] machen.\"",
            "About you: \"Ich komme aus [Stadt], Nepal, und lerne seit [Zeit] Deutsch. Im [Monat Jahr] habe ich die Prüfung [Goethe/telc] [B1/B2] bestanden.\"",
            "Why you: \"Ich habe [Zeit] bei [Betrieb] gearbeitet und dort [Aufgabe] gelernt. Das hat mir gezeigt, dass [echter Grund].\"",
            "Closing: \"Über eine Einladung zu einem Vorstellungsgespräch, auch per Video, freue ich mich sehr. Mit freundlichen Grüßen, [Vorname Nachname]\"",
          ],
        },
        { title: "Prepare the photo (optional)", body: "Only add one if it is clear and friendly. See the photo checklist below. Many employers do not require one.", icon: "camera" },
        { title: "Assemble the folder as one PDF", body: "Order: cover letter, CV, school certificate, German certificate, work or internship references, other certificates. Scan flat, in colour, and check that every page is readable.", icon: "filecheck" },
        { title: "Record your short video", body: "Sixty to ninety seconds in German: name, German level, why this profession, one strength, your start plan. Only with your written permission before anyone publishes it.", icon: "video" },
        { title: "Practise the interview", body: "Answer each question below aloud, in German, three times. Then do a mock interview with a teacher or a friend who asks follow-up questions.", icon: "chat" },
      ],
    },
    checklists: {
      title: "Checklists to tick before you send",
      lead: "Print this or copy it into your phone notes. If one box is empty, fix it before you apply.",
      groups: [
        { title: "CV (Lebenslauf)", items: ["Name, address, phone and email at the top", "Education, most recent first, with month and year", "German level with exam name and date", "Work, internships and family business experience with real tasks", "Skills such as computer, languages and driving licence, only true ones", "Short interests line, no long lists", "Place and date at the end", "No unexplained gaps: one honest line is enough"] },
        { title: "Cover letter (Anschreiben)", items: ["Written for this company and this profession", "The company name and contact person spelled correctly", "One page, short paragraphs", "Says your German level and when you passed", "Mentions one real reason for this profession", "Asks for an interview", "Read aloud once to catch mistakes"] },
        { title: "Photo (if you add one)", items: ["Recent, you alone, face clearly visible", "Plain, light background and good daylight", "Neat, simple clothes you would wear to the job", "A natural, friendly look", "Not a selfie, not cropped from a group photo", "Not edited with filters"] },
        { title: "Folder and email", items: ["One PDF, named Nachname_Vorname_Bewerbung.pdf", "Every certificate is readable and complete", "The email has a clear subject and a short polite text in German", "Your name, phone and email at the end of the message", "Sent from a simple, professional email address", "Saved copy of what you sent, with the date, in your tracker"] },
        { title: "Interview day", items: ["Test the video call, camera and microphone the day before", "Quiet room, plain background, phone charged", "Dressed as for the first day of work", "Looked up the company: where, how big, what they offer", "Three questions of your own ready to ask", "Ready to explain your visa and start-date plan honestly"] },
      ],
    },
    features: {
      title: "Interview questions and honest answers",
      lead: "Prepare an answer in your own words for each. Use only true facts. A short true answer beats a long invented one.",
      cols: 2,
      items: [
        { icon: "building", title: "\"Warum haben Sie sich bei uns beworben?\"", body: "Show you did research: where the company is, what it offers, one detail that interests you. Pattern: \"Ihr Betrieb in [Ort] bietet [etwas Konkretes], und das interessiert mich, weil [Grund].\"" },
        { icon: "target", title: "\"Warum dieser Beruf?\"", body: "Give a real reason and one real experience that connects you to it. \"I could not find anything else\" is not an answer. Pattern: \"Ich möchte [Beruf] lernen, weil ich schon bei [Erfahrung] gemerkt habe, dass mir [Tätigkeit] Freude macht.\"" },
        { icon: "badge", title: "\"Was sind Ihre Stärken und Schwächen?\"", body: "Name two real strengths with a short example. For the weakness, pick something real that you are already working on. Pattern: \"Ich bin [Stärke]. Zum Beispiel habe ich [Beispiel]. Manchmal [Schwäche], deshalb [was Sie dagegen tun].\"" },
        { icon: "users", title: "\"Was machen Sie in Ihrer Freizeit?\"", body: "It tells the employer about teamwork and reliability. Name one or two real activities and what they give you. Pattern: \"In meiner Freizeit [Aktivität]. Dabei lerne ich [Eigenschaft].\"" },
        { icon: "award", title: "\"Warum sollen wir Sie einstellen?\"", body: "Do not say you are the best. Point to your preparation: your German level, your experience, your reliability, and your wish to finish the whole training." },
        { icon: "compass", title: "\"Wo sehen Sie sich in fünf Jahren?\"", body: "Say you want to finish the Ausbildung, work as a qualified professional and keep learning. Keep private plans short." },
        { icon: "plane", title: "\"Wie stellen Sie sich Ihr Leben in Deutschland vor?\"", body: "Employers want to know you have thought about housing, language and homesickness. Say what you have already prepared, and say you want help from the company and from us on the first weeks." },
        { icon: "clock", title: "\"Wann können Sie anfangen?\"", body: "Be honest about the visa. Say the training start date you aim for and that the visa and embassy appointment can take weeks or months. Never promise a date you cannot control." },
        { icon: "money", title: "Pay and money", body: "Ausbildung pay is usually set by the employer's collective agreement or the legal minimum for trainees, so you do not negotiate it like a job. Ask politely what the training allowance is and how housing works." },
        { icon: "chat", title: "Questions you can ask", body: "\"Wie sieht ein normaler Arbeitstag in der Ausbildung aus?\" \"Wer begleitet mich in den ersten Wochen?\" \"Gibt es Hilfe bei der Wohnungssuche?\"" },
      ],
    },
    comparison: {
      title: "Common mistakes and the better way",
      columns: ["Avoid", "Do instead"],
      highlight: 1,
      rows: [
        { label: "Cover letter", cells: ["The same letter sent to every company", "One page written for this company and this profession"] },
        { label: "German level", cells: ["Writing B2 when you have only studied for it", "The level and date on your certificate, and a plan for the next exam"] },
        { label: "CV", cells: ["Long, with empty gaps and hidden dates", "Short, honest, with one line explaining any gap"] },
        { label: "Interview answers", cells: ["Memorised paragraphs read from a screen", "Short answers in your own words, practised aloud"] },
        { label: "Visa timing", cells: ["Promising to start next month", "Saying the real steps and your plan for them"] },
        { label: "Files", cells: ["Photos of certificates taken in poor light", "Flat, clear scans in one PDF"] },
      ],
    },
    apply: true,
    enquiry: {
      title: "Get ready with us",
      lead: "Book a free level check. We will tell you which exam level to aim for and how to prepare. Classes are a separate paid service and placement stays free for workers.",
      course: "German",
      options: ["Ausbildung preparation", "German B1", "German B2", "Not sure, test me"],
      levelLabel: "My current German level",
      levels: ["Beginner (none)", "A1", "A2", "B1", "B2 or higher", "Not sure"],
    },
    faqs: {
      title: "Application kit FAQ",
      items: [
        { q: "Is this guide really free?", a: "Yes. You can use it without joining a class or any service. Our German classes and placement support are separate." },
        { q: "Do I need a photo in a German application?", a: "A photo is usually optional. If you add one, use a clear, friendly, plain-background photo. If you do not have a good one, leave it out." },
        { q: "Can I copy the German sentences exactly?", a: "Use them as patterns only. Replace the brackets with your own true details and change the wording so it sounds like you." },
        { q: "How long should the cover letter be?", a: "One page. Short paragraphs: why this company, who you are, what you can do, and a request for an interview." },
        { q: "Which German level do I need for Ausbildung?", a: "Employers usually ask for B1 or B2, depending on the profession and the company. The exact level is set by the employer and the embassy, so check the posting." },
        { q: "Will a perfect application guarantee a training place?", a: "No. Employers decide who they invite, and authorities decide on visas. A complete, honest application gives you the best chance." },
      ],
    },
    related: {
      title: "Explore more",
      items: [
        { label: "Mock interview kit", body: "Role-play cards and a scoring sheet to practise with a friend", to: "/germany-ausbildung#mock-interview" },
        { label: "Ausbildung in Germany 2027", body: "Professions, requirements and the visa route", to: "/blog/ausbildung-germany-2027-guide" },
        { label: "Ausbildung pathway page", body: "How placement works with Recruitly Group", to: "/germany-ausbildung" },
        { label: "German language classes", body: "A1 to B2 with an Ausbildung preparation track", to: "/learn/german" },
        { label: "For employers: hiring Ausbildung trainees", body: "How hiring from Nepal works", to: "/blog/hiring-ausbildung-trainees-for-germany-employer-guide" },
      ],
    },
    closing: {
      title: "Ready to apply with confidence?",
      body: "Book a free level check today. We will tell you your level, what to study next, and how to get your file ready. Where you fit an employer's need, we introduce you for free.",
      primary: { label: "Book a free level check", to: "/learn/german#enquiry" },
    },
  },

  "ausbildung-mock-interview-kit": {
    seo: {
      title: "Ausbildung Mock Interview Kit: Role-Play Cards, Questions and Scoring Sheet",
      description: "Free mock interview kit for Ausbildung applicants in Germany: how to run a practice interview in German, role-play scenarios for hotel, restaurant and care, situation questions and a scoring sheet.",
    },
    hero: {
      eyebrow: "Free guide · Ausbildung in Germany",
      title: "Mock interview kit: practise your Ausbildung interview in German",
      lead: "Most candidates read about interviews but never say the answers aloud. This kit gives you a 20-minute practice format, role-play scenarios for hotel, restaurant and care, situation questions, and a scoring sheet. Use it with a friend, a teacher or a family member.",
      primary: { label: "Book a free level check", to: "/learn/german#enquiry" },
      secondary: { label: "Chat with us on WhatsApp", href: "https://wa.me/9779743208282?text=" + encodeURIComponent("I used the Ausbildung mock interview kit and want help to prepare and apply for Ausbildung in Germany.") },
      journey: { title: "A 20-minute practice", steps: ["Set up", "Small talk", "About you", "The job", "Situations", "Your questions"] },
    },
    stats: [
      { value: "20 min", label: "One full practice interview" },
      { value: "3 rounds", label: "Do it three times, change one thing each time" },
      { value: "Free", label: "Placement for workers, always" },
    ],
    notice: {
      tone: "info",
      title: "Practice, not a script",
      body: "The scenarios use made-up people. Answer with your own true facts. Never memorise paragraphs: employers ask follow-up questions, and reading from memory shows. This kit does not guarantee an interview, a training place or a visa. For the written application, start with the application steps above this section.",
    },
    intro: {
      title: "How to run the practice",
      paragraphs: [
        "You need two people. One plays the employer and holds the interviewer card. The other is the candidate. If you have a third person, they watch and fill in the scoring sheet. Sit across a table or, better, do it on a video call so you also practise the technology.",
        "Speak German the whole time, even when you make mistakes. If you get stuck, say \"Das habe ich nicht verstanden, könnten Sie das bitte wiederholen?\" and carry on. Asking politely is better than guessing.",
        "After each round, the observer gives two things that went well and one thing to change. Then swap roles. Playing the employer teaches you what employers listen for.",
      ],
      aside: { title: "Before you start", items: ["Phone on silent, camera at eye level", "Written application printed for the interviewer", "Water and a pen for notes", "Timer set to 20 minutes"] },
    },
    timeline: {
      title: "The 20-minute format",
      lead: "Real interviews follow a similar order. Practise each stage.",
      steps: [
        { title: "1. Greeting and small talk (2 min)", body: "Stand up, greet, thank them for the invitation, take a seat when invited.", icon: "handshake", bullets: ["\"Guten Tag, Frau/Herr [Nachname]. Vielen Dank für die Einladung.\"", "Interviewer: \"Wie war Ihre Anreise?\" Candidate: a short, true, friendly answer."] },
        { title: "2. About you (5 min)", body: "Present yourself in about a minute, then answer follow-up questions about your CV and German.", icon: "users", bullets: ["\"Erzählen Sie etwas über sich.\"", "\"Wie lange lernen Sie schon Deutsch, und wie üben Sie?\"", "\"Was haben Sie bisher gearbeitet oder gemacht?\""] },
        { title: "3. The company and the profession (4 min)", body: "Show that you did your homework and know what the training involves.", icon: "building", bullets: ["\"Warum haben Sie sich bei uns beworben?\"", "\"Was stellen Sie sich unter dem Beruf vor?\"", "\"Was glauben Sie, ist in diesem Beruf schwierig?\""] },
        { title: "4. Situation questions (5 min)", body: "The interviewer gives a work situation. The candidate says what they would do, step by step. Use the situation cards below.", icon: "clipboard" },
        { title: "5. Your questions (2 min)", body: "Always have two or three questions ready. It shows interest.", icon: "chat", bullets: ["\"Wie sieht ein normaler Arbeitstag in der Ausbildung aus?\"", "\"Wer ist in den ersten Wochen mein Ansprechpartner?\"", "\"Gibt es Unterstützung bei der Wohnungssuche?\""] },
        { title: "6. Closing (2 min)", body: "Thank them, ask about the next step, and say goodbye politely.", icon: "badge", bullets: ["\"Wann kann ich mit einer Rückmeldung rechnen?\"", "\"Vielen Dank für das Gespräch. Ich würde mich freuen, bei Ihnen zu lernen.\""] },
      ],
    },
    features: {
      title: "Situation cards (the interviewer reads one)",
      lead: "There is no single right answer. The employer wants to see calm thinking, honesty and respect for guests, residents and colleagues.",
      cols: 2,
      items: [
        { icon: "building", title: "Hotel: a guest complains", body: "\"Ein Gast sagt, sein Zimmer ist laut und nicht sauber. Was tun Sie?\" Listen, apologise, offer a solution, tell your supervisor, check back." },
        { icon: "utensils", title: "Restaurant: a busy evening", body: "\"Es ist viel los und zwei Tische warten lange auf das Essen. Was tun Sie?\" Stay calm, tell the guests honestly, ask the team who can help." },
        { icon: "heart", title: "Care: a resident refuses to eat", body: "\"Eine Bewohnerin möchte nichts essen. Was tun Sie?\" Ask politely, find out why, respect the person, inform the nurse. Do not force her." },
        { icon: "alert", title: "You made a mistake", body: "\"Sie haben einen Fehler gemacht. Was tun Sie?\" Say it quickly, tell the person in charge, help fix it, learn from it. Hiding it is the worst answer." },
        { icon: "languages", title: "You do not understand an instruction", body: "\"Ihr Chef erklärt etwas schnell auf Deutsch, und Sie verstehen es nicht.\" Ask politely to repeat, repeat it back in your words, write it down." },
        { icon: "users", title: "A colleague is rude to you", body: "\"Ein Kollege spricht unfreundlich mit Ihnen. Was tun Sie?\" Stay calm, speak to the colleague privately, and talk to your trainer if it continues." },
      ],
    },
    comparison: {
      title: "Role-play scenarios (made-up people)",
      lead: "Give each candidate a card. They answer in character but with true facts about their own German and background.",
      columns: ["Scenario A: Hotel", "Scenario B: Care home", "Scenario C: Restaurant"],
      highlight: 0,
      rows: [
        { label: "Employer", cells: ["Hotel Seeblick, 80 rooms, near a lake", "Pflegeheim Sonnenhof, 60 residents", "Restaurant Zur Linde, family business"] },
        { label: "Training offered", cells: ["Hotelfachmann/-frau, 3 years", "Pflegefachmann/-frau, 3 years", "Restaurantfachmann/-frau, 3 years"] },
        { label: "Interviewer asks about", cells: ["Guests, teamwork, evenings and weekends", "Patience, respect, shift work, physical effort", "Speed, customer contact, working under pressure"] },
        { label: "Candidate prepares", cells: ["Why hotels, one customer-service example", "Why care, one example of helping a family member", "Why restaurants, one example of busy work"] },
        { label: "Watch for", cells: ["Friendly, clear speech", "Calm tone, respect, honesty about limits", "Clear speech, willingness to learn"] },
      ],
    },
    checklists: {
      title: "Scoring sheet for the observer",
      lead: "Score each line 1 (needs work), 2 (good) or 3 (strong). Write one sentence of feedback under each stage.",
      groups: [
        { title: "Understandable German", items: ["Spoke clearly and not too fast", "Used complete sentences", "Asked politely when something was unclear", "Used the right greeting and polite forms (Sie)"] },
        { title: "Honest and specific answers", items: ["Gave true facts, no invented claims", "Gave one concrete example, not only words like \"hard-working\"", "Admitted a limit and said how they are improving"] },
        { title: "Preparation", items: ["Knew something real about the company", "Explained why this profession", "Had questions of their own", "Explained the visa and start-date plan honestly"] },
        { title: "Manner", items: ["Eye contact, smile and calm posture", "Did not interrupt", "Thanked the interviewer at the start and end"] },
      ],
    },
    apply: true,
    enquiry: {
      title: "Want a teacher to run your mock interview?",
      lead: "Book a free level check and tell us you want to practise interviews. Classes and interview practice are separate paid services, and placement stays free for workers.",
      course: "German",
      options: ["Ausbildung preparation", "German B1", "German B2", "Not sure, test me"],
      levelLabel: "My current German level",
      levels: ["Beginner (none)", "A1", "A2", "B1", "B2 or higher", "Not sure"],
    },
    faqs: {
      title: "Mock interview FAQ",
      items: [
        { q: "Do I need to be at B2 to practise?", a: "No. Start at your level. Even at A2 you can practise the greeting, your introduction and polite requests to repeat." },
        { q: "Should I memorise my answers?", a: "No. Learn key phrases and facts, then say them in your own words. Memorised paragraphs fall apart when the interviewer asks a follow-up." },
        { q: "How many times should I practise?", a: "At least three full rounds before a real interview, each on a different day, changing one thing each time." },
        { q: "What if the interview is on video?", a: "Practise on video from the start. Test the camera, microphone and internet, and keep your background plain." },
        { q: "Does practising guarantee an interview or a training place?", a: "No. Employers decide who they invite and who they hire, and authorities decide on visas. Good practice improves your chances." },
      ],
    },
    related: {
      title: "Explore more",
      items: [
        { label: "Application kit", body: "CV, cover letter, photo and interview answers", to: "/germany-ausbildung#application-kit" },
        { label: "Ausbildung pathway page", body: "How placement works with Recruitly Group", to: "/germany-ausbildung" },
        { label: "German language classes", body: "A1 to B2 with an Ausbildung preparation track", to: "/learn/german" },
        { label: "For employers: hiring Ausbildung trainees", body: "How hiring from Nepal works", to: "/blog/hiring-ausbildung-trainees-for-germany-employer-guide" },
      ],
    },
    closing: {
      title: "Practise now, apply with confidence",
      body: "Book a free level check today and we will tell you your level, what to study next, and when you are ready to be introduced to employers. Placement is free for workers.",
      primary: { label: "Book a free level check", to: "/learn/german#enquiry" },
    },
  },
};
