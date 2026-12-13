"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, ExternalLink, Mail, MapPin, Send } from "lucide-react";
import { PROFILE, SOCIAL_LINKS } from "@/data/profile";
import { SocialLinkItem } from "@/types/cms";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";

export function ContactSection({
  email: contactEmail = PROFILE.email,
  location: contactLocation = PROFILE.location,
  socialLinks = SOCIAL_LINKS as unknown as SocialLinkItem[],
}: {
  email?: string;
  location?: string;
  socialLinks?: SocialLinkItem[];
} = {}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (honeypot.trim() !== "") {
      return;
    }

    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (message.trim().length < 10) {
      setError("Please enter a message (at least 10 characters).");
      return;
    }

    const mailSubject = encodeURIComponent(
      subject.trim() || `Portfolio Inquiry from ${name.trim()}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${mailSubject}&body=${mailBody}`;
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-16 md:py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Get In Touch"
            title="Contact"
            description="Open to Software Engineering internships, full-time SDE roles (2027), and technical collaborations."
          />
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl card-linear p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-accent mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-mono text-muted">Primary Email</p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-sm sm:text-base font-medium text-heading hover:text-accent transition-colors"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-mono text-muted">Location</p>
                  <p className="text-sm text-body">{contactLocation}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl card-linear p-6">
              <h3 className="text-sm font-display font-semibold text-heading mb-3">
                Verified Profiles
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {socialLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3 py-2 rounded-xl border border-border bg-surface-alt hover:border-accent/40 text-xs text-body hover:text-heading transition-colors"
                  >
                    <span>{link.name}</span>
                    <ExternalLink className="w-3 h-3 text-muted" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl card-linear p-6 sm:p-8 space-y-4"
            >
              <input
                type="text"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-mono text-muted mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-alt border border-border text-sm text-heading placeholder:text-muted focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-mono text-muted mb-1.5"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-alt border border-border text-sm text-heading placeholder:text-muted focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-mono text-muted mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Software Engineering Opportunity / Collaboration"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-alt border border-border text-sm text-heading placeholder:text-muted focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-mono text-muted mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about the role, project, or inquiry..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-alt border border-border text-sm text-heading placeholder:text-muted focus:outline-none focus:border-accent resize-none"
                />
              </div>

              {error && (
                <p
                  className="text-xs text-rose-600 dark:text-rose-400"
                  role="alert"
                >
                  {error}
                </p>
              )}

              {submitted && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-600/25 dark:border-emerald-500/25 rounded-xl px-3.5 py-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Opening your email client to send directly to {PROFILE.email}.
                </div>
              )}

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-accent text-white text-sm font-medium hover:opacity-90 active:scale-[0.98] transition-all"
              >
                <Send className="w-4 h-4" />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
