import {
  ArrowRight,
  AudioLines,
  BookOpenText,
  Check,
  History,
  MessageCircleQuestion,
  Mic2,
  PenLine,
  Sparkles,
} from "lucide-react";
import { MindUpLogo } from "@/components/brand/mindup-logo";
import { LandingAccountActions } from "@/components/landing/landing-account-actions";

const features = [
  {
    icon: PenLine,
    number: "01",
    title: "Gom ý thành lời",
    description:
      "Bắt đầu bằng vài dòng, lưu lại từng phiên bản và tiếp tục phát triển khi bạn có thêm góc nhìn.",
  },
  {
    icon: Mic2,
    number: "02",
    title: "Tự tin trình bày",
    description:
      "Thu lại phần trình bày, nghe lại và chuyển lời nói thành văn bản khi bạn cần.",
  },
  {
    icon: MessageCircleQuestion,
    number: "03",
    title: "Nhìn theo hướng khác",
    description:
      "Những câu hỏi mở giúp bạn đào sâu suy nghĩ mà vẫn giữ trọn tiếng nói của riêng mình.",
  },
];
const steps = [
  {
    icon: BookOpenText,
    title: "Chọn điều bạn quan tâm",
    description:
      "Khám phá thư viện chủ đề hoặc bắt đầu với nội dung do chính bạn tạo.",
  },
  {
    icon: AudioLines,
    title: "Viết, nói hoặc kết hợp cả hai",
    description:
      "Luyện tập theo cách phù hợp với bạn trong một không gian tập trung.",
  },
  {
    icon: History,
    title: "Lưu lại và nhìn sâu hơn",
    description:
      "Quay lại các phiên bản, bổ sung ý tưởng và tiếp tục khi bạn sẵn sàng.",
  },
];

function PerspectiveMark() {
  return (
    <svg
      aria-hidden="true"
      className="h-auto w-full"
      viewBox="0 0 520 390"
      fill="none"
    >
      <path
        d="M91 51c70 14 107 48 112 102 5 56-49 69-55 120-5 42 34 64 92 70"
        stroke="#0E7470"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M205 159c59 4 96-21 118-72"
        stroke="#C8462B"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M211 162c53 22 100 68 125 134"
        stroke="#7C68B7"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M199 173c-27 57-14 105 38 148"
        stroke="#D4B548"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <circle cx="91" cy="51" r="16" fill="#C8462B" />
      <circle cx="327" cy="78" r="13" fill="#C8462B" />
      <circle cx="341" cy="309" r="13" fill="#7C68B7" />
      <circle cx="247" cy="329" r="13" fill="#D4B548" />
      <path
        d="M382 46c20 7 35 22 41 42M398 42c-1 25 8 43 28 54"
        stroke="#18263A"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/92 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
          <MindUpLogo />
          <nav
            className="hidden items-center gap-7 text-sm font-semibold text-ink-secondary md:flex"
            aria-label="Điều hướng trang giới thiệu"
          >
            <a href="#khong-gian" className="hover:text-brand">
              Bạn có thể làm gì?
            </a>
            <a href="#cach-hoat-dong" className="hover:text-brand">
              Bắt đầu thế nào?
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <LandingAccountActions variant="header" />
          </div>
        </div>
      </header>
      <main>
        <section className="relative overflow-hidden border-b border-line">
          <div className="studio-grid absolute inset-y-0 right-0 hidden w-[46%] opacity-60 lg:block" />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:py-24">
            <div className="relative z-10">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">
                <Sparkles className="size-3.5" />
                Luyện tư duy qua viết và nói
              </div>
              <h1 className="text-balance max-w-3xl font-display text-[clamp(3rem,6.2vw,5.5rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-ink">
                Nghĩ sâu hơn.{" "}
                <span className="relative inline-block text-brand">
                  Nói rõ hơn.
                  <svg
                    className="absolute -bottom-2 left-0 w-full"
                    viewBox="0 0 330 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 8.5C79 2.5 215 2.3 327 6"
                      stroke="#C8462B"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-8 text-ink-secondary sm:text-lg">
                MindUp là nơi bạn biến một suy nghĩ còn mơ hồ thành quan điểm có
                chiều sâu — bằng cách viết, trình bày và nhìn lại hành trình của
                chính mình.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <LandingAccountActions variant="hero" />
                <a
                  href="#cach-hoat-dong"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-warm"
                >
                  Xem cách bắt đầu <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="mt-8 flex max-w-2xl flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-ink-secondary">
                {[
                  "Tự chọn chủ đề",
                  "Luyện theo nhịp riêng",
                  "Tiếp tục bất cứ lúc nào",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <Check className="size-3" />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -top-12 right-0 -z-10 h-56 w-56 rounded-full bg-butter/70 blur-3xl" />
              <PerspectiveMark />
              <div className="paper-shadow absolute right-0 bottom-1 w-[78%] rotate-[-2deg] rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-lavender px-3 py-1 text-[11px] font-bold text-lavender-ink">
                    MỘT GÓC NHÌN MỚI
                  </span>
                  <span className="text-[11px] font-semibold text-ink-muted">
                    Từ bài viết của bạn
                  </span>
                </div>
                <p className="font-reading text-base leading-7 font-medium text-ink sm:text-lg">
                  Nếu nhìn vấn đề từ phía người không đồng ý với bạn, điều gì
                  đáng để cân nhắc nhất?
                </p>
              </div>
              <div className="paper-shadow absolute top-[23%] left-0 rounded-2xl border border-brand-border bg-brand-soft px-4 py-3 text-sm font-bold text-brand sm:left-4">
                <PenLine className="mr-2 inline size-4" /> Viết theo cách của
                bạn
              </div>
              <div className="paper-shadow absolute bottom-0 left-[8%] rounded-2xl border border-[#e4cf86] bg-butter px-4 py-3 text-sm font-bold text-butter-ink">
                <Mic2 className="mr-2 inline size-4" /> Thu lại giọng nói
              </div>
            </div>
          </div>
        </section>
        <section
          id="khong-gian"
          className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-24"
        >
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold tracking-[0.18em] text-coral uppercase">
              Một nơi để ý tưởng trưởng thành
            </p>
            <h2 className="mt-4 font-display text-4xl leading-[1.12] font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
              Luyện tập theo cách tự nhiên nhất với bạn.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-ink-secondary">
              Không cần bắt đầu bằng một bài viết hoàn hảo. Hãy chọn điều bạn
              quan tâm, thử trình bày, rồi nhìn lại để thấy mình có thể đi xa
              hơn.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map(
              ({ icon: Icon, number, title, description }, index) => (
                <article
                  key={title}
                  className={`rounded-3xl border p-6 transition-all hover:-translate-y-1 hover:shadow-lg sm:p-7 ${index === 2 ? "border-[#d7cff3] bg-lavender/65" : "border-line bg-surface"}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex size-11 items-center justify-center rounded-2xl ${index === 2 ? "bg-white/70 text-lavender-ink" : "bg-brand-soft text-brand"}`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="font-display text-3xl font-semibold text-line-strong">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-7 text-lg font-extrabold text-ink">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-ink-secondary">
                    {description}
                  </p>
                </article>
              ),
            )}
          </div>
        </section>
        <section
          id="cach-hoat-dong"
          className="border-y border-line bg-ink text-white"
        >
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-18 sm:px-8 sm:py-24 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
            <div>
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-coral">
                <BookOpenText className="size-6" />
              </span>
              <h2 className="mt-6 font-display text-4xl leading-tight font-semibold tracking-[-0.04em] sm:text-5xl">
                Bắt đầu nhẹ nhàng, tiến bộ theo cách của bạn.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/70 sm:text-base">
                Chỉ cần một chủ đề khiến bạn muốn lên tiếng. MindUp giúp hành
                trình luyện tập trở nên dễ theo dõi hơn.
              </p>
            </div>
            <ol className="space-y-3">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <li
                  key={title}
                  className="flex gap-4 rounded-2xl border border-white/12 bg-white/[0.055] p-5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-butter">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-bold">
                      <span className="mr-2 text-butter">0{index + 1}</span>
                      {title}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-white/65">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="px-5 py-18 sm:px-8 sm:py-24">
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-brand-border bg-brand px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
            <div className="studio-grid absolute inset-0 opacity-20" />
            <div className="relative">
              <p className="text-xs font-extrabold tracking-[0.18em] text-brand-border uppercase">
                Một phiên luyện tập có thể bắt đầu ngay hôm nay
              </p>
              <h2 className="text-balance mx-auto mt-4 max-w-2xl font-display text-4xl leading-tight font-semibold tracking-[-0.04em] sm:text-5xl">
                Bạn đang nghĩ về điều gì?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                Chọn một chủ đề, dành vài phút cho nó và để góc nhìn của bạn dần
                thành hình.
              </p>
              <div className="mt-8">
                <LandingAccountActions variant="closing" />
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-[1.5fr_1fr_1fr] sm:px-8">
          <div>
            <MindUpLogo />
            <p className="mt-3 max-w-sm text-sm leading-6 text-ink-secondary">
              Không gian để bạn luyện cách suy nghĩ, trình bày và lắng nghe
              chính mình.
            </p>
          </div>
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
              Khám phá
            </h2>
            <nav className="mt-3 flex flex-col items-start gap-2 text-sm text-ink-secondary">
              <a href="#khong-gian" className="hover:text-brand">
                Bạn có thể làm gì?
              </a>
              <a href="#cach-hoat-dong" className="hover:text-brand">
                Bắt đầu thế nào?
              </a>
            </nav>
          </div>
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
              Tài khoản
            </h2>
            <nav className="mt-3 flex flex-col items-start gap-2 text-sm text-ink-secondary">
              <LandingAccountActions variant="footer" />
            </nav>
          </div>
        </div>
        <div className="border-t border-line">
          <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-ink-muted sm:px-8">
            MindUp · Mỗi góc nhìn đều có thể trở nên rõ ràng hơn.
          </p>
        </div>
      </footer>
    </div>
  );
}
