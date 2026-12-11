import { Crosshair } from "lucide-react";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Crosshair className="size-10 text-accent" aria-hidden />
        <h1 className="text-2xl font-bold tracking-tight">RATZ Shooting Center</h1>
      </div>
      {children}
    </main>
  );
}
