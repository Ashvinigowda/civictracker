import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";

export default function TermsOfService() {
  return (
    <Layout>
      <SEO
        title="Terms of Service | CivicTrack AI"
        description="Read the CivicTrack AI Terms of Service governing public civic issue reporting, AI classification, and platform use."
        path="/terms"
      />
      <div className="container mx-auto px-6 py-24 max-w-4xl">
        <div className="mb-12">
          <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3">Legal</p>
          <h1 className="text-4xl md:text-5xl font-heading font-normal text-foreground tracking-tight mb-4">
            Terms of Service
          </h1>
          <p className="text-sm text-muted-foreground">Last updated: December 12, 2026</p>
        </div>

        <div className="space-y-8 rounded-[2rem] border border-border bg-card p-8 md:p-10 text-muted-foreground leading-relaxed shadow-sm">
          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">1. Acceptance of Terms</h2>
            <p>
              By accessing or using CivicTrack AI to report, track, or manage civic infrastructure issues, you agree to
              comply with these Terms of Service and all applicable local laws.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">2. Responsible Reporting</h2>
            <p>
              You agree to submit accurate descriptions, locations, and photographs of genuine civic issues (such as
              potholes, waste accumulation, water leaks, or streetlight outages). Spam, fabricated reports, and abusive or
              unlawful content are prohibited and may be removed without notice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">3. AI Classification &amp; Resolution</h2>
            <p>
              Automated issue detection is provided to assist categorization and routing. CivicTrack AI does not
              guarantee response timelines or municipal repair outcomes; for life-safety emergencies, contact local
              emergency services directly.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">4. Contact</h2>
            <p>
              Questions regarding these terms may be sent to{" "}
              <a href="mailto:support@civictrack.ai" className="text-primary hover:underline">
                support@civictrack.ai
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
