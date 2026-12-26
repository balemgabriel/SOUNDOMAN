import { Suspense } from "react";
import { MainMenu } from "@/components/MainMenu";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="dot-grid flex min-h-screen items-center justify-center bg-[#F4F3EE] font-display text-xl font-black uppercase">
          LOADING SOUNDOMAN...
        </div>
      }
    >
      <MainMenu />
    </Suspense>
  );
}
