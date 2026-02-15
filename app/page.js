import Link from "next/link";

export default function Home() {
  return (
    <div className="card p-6">
      <h1 className="text-2xl font-bold">Electronic Eye Clinic Medical Record</h1>
      <p className="text-clinicMuted mt-2">Go to Doctor’s Desk workspace.</p>

      <div className="mt-6">
        <Link href="/doctor" className="btn-primary">
          Open Doctor’s Desk
        </Link>
      </div>
    </div>
  );
}
