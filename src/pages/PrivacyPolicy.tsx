import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";

export default function PrivacyPolicy() {
  return (
    <Layout>
      <SEO
        title="Privacy Policy | CivicTrack AI"
        description="Learn how CivicTrack AI handles civic issue reports, uploaded photos, location details, and account information."
        path="/privacy"
      />
      <div className="container mx-auto px-6 py-24 max-w-4xl">
        <div className="mb-12">
          <p className="text-sm font-bold text-primary uppercase tracking-widest mb-3">Legal</p>
          <h1 className="text-4xl md:text-5xl font-heading font-normal text-foreground tracking-tight mb-4">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground">Last updated: December 12, 2026</p>
        </div>

        <div className="space-y-8 rounded-[2rem] border border-border bg-card p-8 md:p-10 text-muted-foreground leading-relaxed shadow-sm">
          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">1. Information We Collect</h2>
            <p>
              When you submit a civic issue report on CivicTrack AI, we collect the issue category, location description,
              map coordinates, written description, and any photo evidence you choose to upload. If you sign in as a
              municipal administrator or department member, we also store your name, email address, and assigned role.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">2. How We Use Information</h2>
            <p>
              Submitted report details and photos are used to classify civic infrastructure problems, display public
              issue pins on the live map, route tasks to municipal departments, and track resolution status from report
              through completion.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">3. Public Visibility</h2>
            <p>
              Reported civic issue categories, descriptions, approximate street locations, statuses, and uploaded issue
              photos may appear publicly on the CivicTrack AI map and complaint tracker so citizens can monitor
              neighborhood progress. Please avoid including sensitive personal information in descriptions or photos.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-heading font-semibold text-foreground">4. Local Preferences &amp; Contact</h2>
            <p>
              CivicTrack AI stores your selected display theme and language preference locally in your browser. For
              questions about your data or to request removal of a report, contact{" "}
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
