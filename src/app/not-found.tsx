import Link from "next/link";
import { PocketVaultLogo } from "@/components/PocketVaultLogo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0D0A09] px-4 text-center text-white">
      <PocketVaultLogo size={52} />
      <h1 className="heading-2 mt-6 text-white">Page not found</h1>
      <p className="body-3 mt-2 max-w-md text-[#F4EFEA]/65">
        The vault page you requested does not exist. Return to PocketVault to
        explore verified real world assets on Solana.
      </p>
      <Link
        href="/"
        className="pv-transition redshift-cta mt-7 rounded-xl px-5 py-3 button-sm"
      >
        Back to PocketVault
      </Link>
    </main>
  );
}
