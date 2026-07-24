import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="flex min-h-screen w-full flex-col items-center justify-center bg-white px-6 py-20 sm:px-12 lg:px-24">
      {/* Hero Text Content */}
      <div className="flex max-w-[597px] flex-col items-center gap-2 text-center">
        <h1 className="font-instrument text-[32px] font-medium leading-[1.22] tracking-[-0.04em] text-black/20 sm:text-[40px] lg:text-[48px]">
          Why <span className="text-[#0D28A6]">Read</span> When You Can{" "}
          <span className="text-[#0D28A6]">Listen!!</span>
        </h1>

        <p className="mt-0 max-w-[597px] text-xs font-medium leading-[1.22] tracking-[-0.04em] text-black/50 sm:text-base">
          Your Working partner lives in your os help you convert textual content
          into your preferred audio or language.
        </p>
      </div>

      {/* Ear Illustration — CSS colorized from B&W source */}
      <div className="mt-8 sm:mt-16 lg:mt-20">
        <div className="rotate-[0.36deg]">
          <div className="relative">
            <Image
              src="/ear.png"
              alt="Halftone ear illustration representing audio listening"
              width={229}
              height={257}
              className="h-auto w-[220px] sm:w-[280px] lg:w-[329px]"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
