import Link from "next/link";
import { ImploaMark } from "@/components/ui";

// No auth yet (SPEC §3), so signing out only shows this screen.
export default function SignOutPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas p-6">
      <div className="card w-full max-w-sm p-8 text-center">
        <div className="mb-4 flex justify-center">
          <ImploaMark size={40} />
        </div>
        <h1 className="text-xl font-semibold">You&apos;re signed out</h1>
        <p className="mt-1 text-[15px] text-ink-3">See you back on the board.</p>
        <Link href="/" className="btn btn-primary mt-6 w-full">
          Sign in again
        </Link>
      </div>
    </main>
  );
}
