// End-of-post call to action. The next step depends on what the post is about (employer guide -> request talent,
// Italy -> deadlines tracker, CEE -> predictor, ...). Real links, so crawlers and "open in new tab" work.
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { nextStepFor } from "@/lib/blogLinks";
import { track } from "@/lib/track";

const EndOfPostCTA = ({ title, tags }: { title: string; tags?: string[] }) => {
  const step = nextStepFor({ title, tags });
  return (
    <div className="rounded-2xl border border-accent/20 bg-accent/5 p-8 text-center">
      <h3 className="mb-3 text-xl font-bold text-foreground">{step.heading}</h3>
      <p className="mx-auto mb-6 max-w-md text-muted-foreground">{step.body}</p>
      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild className="group">
          <Link to={step.primary.to} onClick={() => track("blog_cta_click", { target: step.primary.to, kind: "primary" })}>
            {step.primary.label}<ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={step.secondary.to} onClick={() => track("blog_cta_click", { target: step.secondary.to, kind: "secondary" })}>{step.secondary.label}</Link>
        </Button>
      </div>
    </div>
  );
};

export default EndOfPostCTA;
