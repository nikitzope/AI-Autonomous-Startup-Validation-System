import Link from "next/link";
import { Button } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h2 className="text-3xl font-bold text-[#F3F0E8]">404 — Page Not Found</h2>
      <p className="mt-2 text-sm text-[#96938A]">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6">
        <Link href="/dashboard">
          <Button variant="primary">Return to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
