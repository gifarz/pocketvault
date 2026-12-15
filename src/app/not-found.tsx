import Link from "next/link";
import { PocketVaultLogo } from "@/components/PocketVaultLogo";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#0D0A09] px-4 pt-28 pb-20 text-center text-white">
      <PocketVaultLogo size={56} />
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
    </div>
  );
}
