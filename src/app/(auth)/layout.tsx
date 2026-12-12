import Image from "next/image";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-8">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <Image src="/logo.png" alt="Logo grupy RATZ" width={176} height={176} preload className="size-44" />
        <h1 className="text-2xl font-bold tracking-tight">RATZ Shooting Center</h1>
      </div>
      {children}
    </main>
  );
}
