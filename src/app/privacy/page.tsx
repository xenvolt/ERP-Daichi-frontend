import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Privacy policy — IndicaFert",
  description:
    "How the IndicaFert sales app from Daichi International collects, uses, shares, and protects location, photos, and account data.",
};

const LAST_UPDATED = "30 November 2026";
const PRIVACY_EMAIL = "info@daichi-international.in";

const sections = [
  { id: "about", title: "About this policy" },
  { id: "who-we-are", title: "Who we are" },
  { id: "data-we-collect", title: "Data we collect" },
  { id: "location", title: "Location and My tracking" },
  { id: "permissions", title: "Phone permissions" },
  { id: "how-we-use", title: "How we use data" },
  { id: "sharing", title: "Who can see your data" },
  { id: "service-providers", title: "Service providers" },
  { id: "security", title: "How we protect data" },
  { id: "retention", title: "How long we keep data" },
  { id: "your-choices", title: "Your choices and rights" },
  { id: "deletion", title: "Deleting your login" },
  { id: "children", title: "Children" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact us" },
] as const;

function Section({ id, index, title, children }: { id: string; index: number; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 space-y-3 border-t border-slate-200 pt-8">
      <h2 className="text-xl font-semibold text-slate-900">
        <span className="mr-2 text-emerald-700">{index}.</span>
        {title}
      </h2>
      <div className="space-y-3 leading-7 text-slate-700">{children}</div>
    </section>
  );
}

function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export default function PrivacyPage() {
  const n = (id: (typeof sections)[number]["id"]) => sections.findIndex((s) => s.id === id) + 1;
  const title = (id: (typeof sections)[number]["id"]) => sections.find((s) => s.id === id)!.title;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-5 py-6">
          <Image
            src="/branding/daichi-logo.png"
            alt="Daichi International"
            width={64}
            height={56}
            className="h-14 w-auto object-contain"
            priority
          />
          <div className="leading-tight">
            <p className="text-lg font-bold tracking-tight text-slate-900">Daichi International</p>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">IndicaFert sales app</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-5 py-10">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Privacy policy</h1>
          <p className="text-sm text-slate-500">Last updated {LAST_UPDATED}</p>
          <p className="leading-7 text-slate-700">
            This policy explains what the IndicaFert Android app and its server collect, why, who can see it, and the
            choices you have. IndicaFert is a work app for the sales staff of Daichi International. It is not offered to
            the public.
          </p>
        </div>

        <nav aria-labelledby="toc-heading" className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 id="toc-heading" className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
            Contents
          </h2>
          <ol className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-emerald-800 underline-offset-4 hover:underline">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Section id="about" index={n("about")} title={title("about")}>
          <p>
            This policy covers the IndicaFert Android app (package <code className="text-sm">com.daichi.indicafert</code>)
            and the Daichi server it connects to. Your login is created by Daichi International; you cannot create an
            account in the app. By using the app for your work you are informed of the processing described here. Where
            this policy asks for your consent, such as for My tracking, the app asks you in the app before it starts.
          </p>
        </Section>

        <Section id="who-we-are" index={n("who-we-are")} title={title("who-we-are")}>
          <p>Daichi International is responsible for the personal data described in this policy.</p>
          <address className="not-italic">
            Daichi International
            <br />
            A-501, 4th Floor, Mega Center, Magarpatta, Hadapsar
            <br />
            Pune 411028, Maharashtra, India
            <br />
            Email:{" "}
            <a href={`mailto:${PRIVACY_EMAIL}`} className="text-emerald-800 underline underline-offset-4">
              {PRIVACY_EMAIL}
            </a>
          </address>
        </Section>

        <Section id="data-we-collect" index={n("data-we-collect")} title={title("data-we-collect")}>
          <p>
            <strong>About you, the salesperson</strong>
          </p>
          <List
            items={[
              "Account details: name, work email, phone number, employee ID, role, and sales zone.",
              "Sign-in: your password is checked by the server and stored there only as a one-way hash. The app keeps a sign-in token, not your password.",
              "Daily activity report: places to visit, sales and collection targets, opening odometer reading, and an odometer photo.",
              "Daily closing report: places visited, sales and collection achieved, closing odometer reading, and an odometer photo.",
              "Dealer visits: the dealer or prospect, purpose, people met, discussion notes, next action, and, if you tap Capture my location, one location.",
              "My tracking: location points with time and accuracy, as described in section " + n("location") + ".",
              "Orders, dealers, and farmer recommendations you create, with the time you created them.",
            ]}
          />
          <p>
            <strong>About other people you record</strong>
          </p>
          <List
            items={[
              "Dealers you add: firm name, proprietor, contact number, email, GST and PAN numbers, and business address.",
              "Farmers in a recommendation: name, contact number, village, taluka, district, crop, land size, and the advice given.",
            ]}
          />
          <p>
            Enter this information only for genuine work and only with the person&apos;s knowledge. The app does not
            collect your contacts, messages, call logs, files, browsing history, or advertising ID, and it contains no
            advertising or third-party analytics.
          </p>
        </Section>

        <Section id="location" index={n("location")} title={title("location")}>
          <List
            items={[
              <>
                <strong>Dealer visit:</strong> one location is saved only when you tap Capture my location.
              </>,
              <>
                <strong>My tracking is off until you turn it on.</strong> Before it starts, the app shows a notice and
                you choose Turn on or decline.
              </>,
              <>
                While it is on, the app records a location point about every 30 minutes between 9:00 and 20:00 India
                time, <strong>including while the app is closed or not in use</strong>. A notification stays visible
                while tracking runs.
              </>,
              "Tracking stops when you turn it off or sign out. Points are not sent outside 9:00 to 20:00.",
              "If you allow location only while using the app, points are sent only while IndicaFert is open.",
            ]}
          />
        </Section>

        <Section id="permissions" index={n("permissions")} title={title("permissions")}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-300 text-slate-900">
                  <th className="py-2 pr-4 font-semibold">Permission</th>
                  <th className="py-2 font-semibold">Used for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-2 pr-4 align-top">Location (precise, approximate)</td>
                  <td className="py-2">Dealer visit location and My tracking.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 align-top">Location all the time</td>
                  <td className="py-2">My tracking while the app is closed, only after you turn it on.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 align-top">Camera and photo picker</td>
                  <td className="py-2">Taking or choosing the odometer photo for daily reports.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 align-top">Notifications</td>
                  <td className="py-2">Showing that My tracking is on.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 align-top">Foreground service, start at boot</td>
                  <td className="py-2">Keeping My tracking running, and resuming it after a restart while it is on.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 align-top">Internet</td>
                  <td className="py-2">Sending your work records to the Daichi server.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>You can refuse or remove any permission in your phone settings. Features that need it will stop working.</p>
        </Section>

        <Section id="how-we-use" index={n("how-we-use")} title={title("how-we-use")}>
          <List
            items={[
              "To run your work day: reports, visits, orders, dealers, and farmer recommendations.",
              "To check field activity: planned versus actual work, odometer readings, and travel during working hours.",
              "To approve orders and dealers and to supply products.",
              "To keep the app secure, for example to stop a deactivated login from being used.",
            ]}
          />
          <p>We do not sell personal data and do not use it for advertising.</p>
        </Section>

        <Section id="sharing" index={n("sharing")} title={title("sharing")}>
          <List
            items={[
              "You can see your own reports, visits, orders, farmer recommendations, and tracking trail.",
              "Daichi managers and administrators can see the records of the sales staff they manage, including tracking trails and odometer photos. Accounts and logistics staff see the orders and dealer records they need for billing and delivery.",
              "Other salespeople cannot see your orders, farmer records, or trail.",
              "Salespeople cannot see a dealer's Aadhaar number or bank account numbers.",
              "We may disclose data where the law requires it.",
            ]}
          />
        </Section>

        <Section id="service-providers" index={n("service-providers")} title={title("service-providers")}>
          <p>We use these providers to run IndicaFert. They process data on our behalf:</p>
          <List
            items={[
              "Render: hosts the IndicaFert server.",
              "MongoDB Atlas: stores the IndicaFert database.",
              "Vercel: hosts the Daichi web dashboard and this page.",
              "Google: Android location services on your phone.",
              "OpenStreetMap: supplies the map images when the trail map is shown. Your phone requests the map area being viewed; your location points stay inside IndicaFert.",
              "Email delivery (Resend or our mail server): sends work reports to Daichi management.",
            ]}
          />
        </Section>

        <Section id="security" index={n("security")} title={title("security")}>
          <List
            items={[
              "All traffic between the app and the server uses HTTPS.",
              "Passwords are stored only as one-way hashes.",
              "On the phone, the sign-in token is kept in Android's encrypted secure storage and is removed when you sign out.",
              "Each request is checked against your role, and only records you are allowed to see are returned.",
            ]}
          />
          <p>No system is completely secure. Tell us at once if you think your login has been misused.</p>
        </Section>

        <Section id="retention" index={n("retention")} title={title("retention")}>
          <p>
            Work records (reports, odometer photos, visits, tracking points, orders, dealer and farmer records) are kept
            as Daichi business records for as long as Daichi needs them for its operations, accounts, and legal duties.
            They are not deleted automatically. A Daichi administrator can delete them. The app on your phone keeps only
            your sign-in token and a few settings, and removes them when you sign out.
          </p>
        </Section>

        <Section id="your-choices" index={n("your-choices")} title={title("your-choices")}>
          <List
            items={[
              "Turn My tracking off at any time in the app.",
              "Remove location, camera, or notification access in your phone settings.",
              "Ask us for a copy of your personal data, or ask us to correct or delete it.",
              "Raise a complaint about how your data is handled.",
            ]}
          />
          <p>
            Send requests to{" "}
            <a href={`mailto:${PRIVACY_EMAIL}`} className="text-emerald-800 underline underline-offset-4">
              {PRIVACY_EMAIL}
            </a>
            . We may keep records that we need for accounts or the law.
          </p>
        </Section>

        <Section id="deletion" index={n("deletion")} title={title("deletion")}>
          <p>
            In the app, open <strong>Profile</strong> and choose <strong>Ask to delete my account</strong>, or email{" "}
            <a href={`mailto:${PRIVACY_EMAIL}`} className="text-emerald-800 underline underline-offset-4">
              {PRIVACY_EMAIL}
            </a>{" "}
            from your work email. A Daichi administrator then deletes the login. Your login stays active until they do.
            Work records you created, such as orders and reports, are kept as business records as described in section{" "}
            {n("retention")}.
          </p>
        </Section>

        <Section id="children" index={n("children")} title={title("children")}>
          <p>IndicaFert is for Daichi International staff only. It is not meant for children.</p>
        </Section>

        <Section id="changes" index={n("changes")} title={title("changes")}>
          <p>
            We will update this page when the app changes how it handles data, and change the date at the top. Significant
            changes will also be announced to staff.
          </p>
        </Section>

        <Section id="contact" index={n("contact")} title={title("contact")}>
          <p>
            For any privacy question or request, email{" "}
            <a href={`mailto:${PRIVACY_EMAIL}`} className="text-emerald-800 underline underline-offset-4">
              {PRIVACY_EMAIL}
            </a>{" "}
            or write to Daichi International at the address in section {n("who-we-are")}.
          </p>
        </Section>

        <footer className="border-t border-slate-200 pt-6 text-sm text-slate-500">
          <a href="#about" className="underline underline-offset-4">
            Back to top
          </a>
          <span className="mx-2">·</span>© 2026 Daichi International
        </footer>
      </main>
    </div>
  );
}
