import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { BLOG_CONSENT_TEXT, subscribeNewsletter } from "@/lib/emailSubscribe";

interface NewsletterBoxProps {
  variant?: 'sidebar' | 'full';
}

const NewsletterBox = ({ variant = 'sidebar' }: NewsletterBoxProps) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot: people never see it, bots fill it in

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setIsSubmitting(true);
    
    const ok = await subscribeNewsletter(email.trim(), website);
    if (ok) {
      toast.success('Check your inbox', { description: 'If you are new to our list, click the link we email you to confirm.' });
      setEmail('');
    } else {
      toast.error('We could not sign you up right now. Please try again.');
    }
    setIsSubmitting(false);
  };

  const honeypot = (
    <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)}
      tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
  );
  const consent = (
    <>{BLOG_CONSENT_TEXT} <Link to="/privacy" className="underline">Privacy notice</Link></>
  );

  if (variant === 'full') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-8 md:p-12 text-primary-foreground"
      >
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary-foreground/10 flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8" />
          </div>
          <h3 className="text-2xl md:text-3xl font-bold mb-4">
            Stay Updated with Our Newsletter
          </h3>
          <p className="text-primary-foreground/80 mb-8 max-w-lg mx-auto">
            Get the latest insights on global careers, education opportunities, and immigration news delivered to your inbox.
          </p>
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60"
            />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 shrink-0"
            >
              {isSubmitting ? 'Joining...' : 'Join Now'}
              <Send className="ml-2 w-4 h-4" />
            </Button>
            {honeypot}
          </form>
          <p className="mt-3 text-xs text-primary-foreground/70">{consent}</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="bg-card rounded-2xl border border-border/50 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
          <Mail className="w-5 h-5 text-accent" />
        </div>
        <h4 className="font-semibold text-foreground">Newsletter</h4>
      </div>
      <p className="text-sm text-muted-foreground mb-4">
        Subscribe to get the latest updates and insights.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          type="email"
          placeholder="Your email"
          aria-label="Email address"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full"
        />
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          {isSubmitting ? 'Joining...' : 'Join'}
        </Button>
        {honeypot}
        <p className="text-xs text-muted-foreground">{consent}</p>
      </form>
    </div>
  );
};

export default NewsletterBox;
