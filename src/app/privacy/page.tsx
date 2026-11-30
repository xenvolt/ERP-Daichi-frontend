import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy policy — AgriFlow",
  description: "How the AgriFlow sales app uses location, photos, and account data.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 px-5 py-10 text-slate-800">
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">AgriFlow privacy policy</h1>
      <p className="text-sm text-slate-500">Daichi International · last updated 30 November 2026</p>
      <p>
        AgriFlow is a work app for Daichi International sales staff. It is not a public consumer app. Your employer
        creates the login. This page explains what the Android app collects and why.
      </p>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Account</h2>
        <p>
          The app stores your name, email, phone, employee ID, and role so you can sign in. Passwords are checked by
          the company server and are not kept on the phone after sign-in. The sign-in token is stored in the
          phone&apos;s secure storage.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Location</h2>
        <p>
          A dealer visit can save one location when you tap Capture my location. My tracking is off until you turn it
          on. After you accept the in-app notice, the app records a point about every 30 minutes between 9:00 and
          20:00 India time, including while the app is closed or not in use, until you turn it off or sign out. The
          trail is visible to you and to company managers. Turning tracking off stops new points.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Photos and field reports</h2>
        <p>
          The daily activity report and daily closing report require a photo of the vehicle odometer. The photo is
          sent with the report and kept with that day&apos;s record. The camera and photo library are used only when
          you take or choose that photo.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Dealers, orders, and farmers</h2>
        <p>
          You can see dealer contact details needed for a visit, create orders, and record a farmer recommendation you
          entered. You cannot see another salesperson&apos;s orders or farmer phone numbers, and you cannot see a
          dealer&apos;s Aadhaar number or bank account number. You cannot approve a dealer or set a credit limit.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Deleting a login</h2>
        <p>
          In Profile, choose Ask to delete my account. That sends a request to your admin. The login stays active
          until an admin deletes it. Dealer and product records are not deleted. To ask another way, contact your
          Daichi administrator.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Who this is for</h2>
        <p>
          Location tracking is for managing the company&apos;s own sales staff during working hours. It is not offered
          to the public and it is not used to track people outside the company.
        </p>
      </section>
    </main>
  );
}
