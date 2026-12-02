import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BookOpenText,
  Check,
  MessageCircleQuestion,
  Mic2,
  PenLine,
  Sparkles,
} from "lucide-react";
import { MindUpLogo } from "@/components/brand/mindup-logo";

const features = [
  {
    icon: PenLine,
    number: "01",
    title: "Viết theo cách của bạn",
    description:
      "Một không gian trình bày tự do, không ép bạn vào khuôn luận điểm hay đáp án mẫu.",
  },
  {
    icon: Mic2,
    number: "02",
    title: "Nói để nhìn rõ hơn",
    description:
      "Ghi lại phần trình bày, nghe lại và chuyển lời nói thành văn bản khi bạn cần.",
  },
  {
    icon: MessageCircleQuestion,
    number: "03",
    title: "Mở thêm góc nhìn",
    description:
      "Nhận ba câu hỏi gợi mở dựa trên phiên bản đã lưu — không chấm điểm, không viết thay.",
  },
];

const steps = [
  "Chọn một nội dung khiến bạn muốn lên tiếng",
  "Viết, nói và lưu lại từng phiên bản lập luận",
  "Xem câu hỏi gợi mở rồi tự phát triển góc nhìn",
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
    <main className="min-h-screen overflow-hidden bg-canvas">
      <header className="relative z-20 border-b border-line/80 bg-canvas/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
          <MindUpLogo />
          <nav
            className="hidden items-center gap-8 text-sm font-semibold text-ink-secondary md:flex"
            aria-label="Điều hướng chính"
          >
            <a className="transition-colors hover:text-brand" href="#cach-hoat-dong">
              Cách hoạt động
            </a>
            <a className="transition-colors hover:text-brand" href="#khong-gian-luyen-tap">
              Không gian luyện tập
            </a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dang-nhap"
              className="whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-secondary transition-colors hover:bg-warm hover:text-ink sm:px-4"
            >
              Đăng nhập
            </Link>
            <Link
              href="/dang-ky"
              className="whitespace-nowrap rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-md"
            >
              Bắt đầu
            </Link>
          </div>
        </div>
      </header>

      <section className="relative border-b border-line">
        <div className="studio-grid absolute inset-y-0 right-0 hidden w-[48%] opacity-60 lg:block" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Không gian dành cho tư duy của riêng bạn
            </div>
            <h1 className="max-w-3xl font-display text-[clamp(3rem,7vw,6.6rem)] leading-[0.91] font-semibold tracking-[-0.055em] text-ink">
              Mở một
              <span className="relative mx-3 inline-block text-brand sm:mx-4">
                góc nhìn.
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  viewBox="0 0 260 12"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5C67 2.5 165 2.3 257 6"
                    stroke="#C8462B"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <br />
              Tiến một bước tư duy.
            </h1>
            <p className="mt-8 max-w-xl text-base leading-8 text-ink-secondary sm:text-lg">
              MindUp giúp bạn luyện tập trình bày quan điểm bằng viết và lời nói,
              lưu lại hành trình thay đổi và khám phá những câu hỏi đáng suy nghĩ hơn.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/dang-ky"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-coral-hover hover:shadow-lg"
              >
                Bắt đầu luyện tập
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href="#cach-hoat-dong"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line-strong bg-surface px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-warm"
              >
                Xem cách hoạt động
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-ink-muted">
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-brand" />Không chấm điểm
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-brand" />Không viết bài thay
              </span>
              <span className="inline-flex items-center gap-2">
                <Check className="size-4 text-brand" />Bài luyện tập riêng tư
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -top-16 right-0 -z-10 h-64 w-64 rounded-full bg-butter/75 blur-3xl" />
            <div className="absolute -bottom-16 left-4 -z-10 h-64 w-64 rounded-full bg-lavender/80 blur-3xl" />
            <PerspectiveMark />
            <div className="paper-shadow absolute right-0 bottom-1 w-[76%] rotate-[-2deg] rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <span className="rounded-full bg-lavender px-3 py-1 text-[11px] font-bold text-lavender-ink">
                  CÂU HỎI GỢI MỞ
                </span>
                <span className="text-[11px] font-semibold text-ink-muted">Dựa trên Bản 3</span>
              </div>
              <p className="font-reading text-base leading-7 font-medium text-ink sm:text-lg">
                Điều gì có thể khiến một người có cùng dữ kiện nhưng đi đến kết luận khác với bạn?
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="khong-gian-luyen-tap" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold tracking-[0.18em] text-coral uppercase">
            Một studio, không phải phòng thi
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            Tập trung vào điều bạn muốn nói.
          </h2>
          <p className="mt-5 text-base leading-8 text-ink-secondary">
            Mỗi công cụ xuất hiện đúng lúc và lùi lại khi bạn cần một khoảng trống để suy nghĩ.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {features.map(({ icon: Icon, number, title, description }, index) => (
            <article
              key={title}
              className={`group rounded-3xl border p-6 transition-all hover:-translate-y-1 hover:shadow-lg sm:p-8 ${
                index === 2 ? "border-[#d7cff3] bg-lavender/65" : "border-line bg-surface"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex size-11 items-center justify-center rounded-2xl ${
                    index === 2 ? "bg-white/70 text-lavender-ink" : "bg-brand-soft text-brand"
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-3xl font-semibold text-line-strong">{number}</span>
              </div>
              <h3 className="mt-8 text-lg font-extrabold tracking-[-0.025em] text-ink">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-ink-secondary">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="cach-hoat-dong" className="border-y border-line bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-coral text-white">
              <BookOpenText className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-6 font-display text-4xl leading-tight font-semibold tracking-[-0.04em] sm:text-5xl">
              Một lượt luyện tập, ba bước rõ ràng.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
              Không có bảng điểm hay đáp án đúng. Chỉ có những phiên bản giúp bạn nhìn thấy mình đã suy nghĩ như thế nào.
            </p>
          </div>
          <ol className="space-y-3">
            {steps.map((step, index) => (
              <li
                key={step}
                className="flex gap-5 rounded-2xl border border-white/12 bg-white/[0.055] p-5 sm:p-6"
              >
                <span className="font-display text-2xl font-semibold text-butter">0{index + 1}</span>
                <div>
                  <p className="font-bold text-white">{step}</p>
                  {index === 1 && (
                    <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-white/55">
                      <AudioLines className="size-4 text-brand-border" />
                      Văn bản và bản ghi âm có thể tồn tại song song
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-brand-border bg-brand px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <div className="studio-grid absolute inset-0 opacity-20" />
          <div className="relative">
            <p className="text-xs font-extrabold tracking-[0.18em] text-brand-border uppercase">
              Góc nhìn đầu tiên bắt đầu từ một câu hỏi
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl leading-tight font-semibold tracking-[-0.04em] sm:text-5xl">
              Bạn đang muốn nghĩ rõ hơn về điều gì?
            </h2>
            <Link
              href="/dang-ky"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-coral px-6 py-3 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-coral-hover"
            >
              Tạo tài khoản miễn phí
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <MindUpLogo compact />
          <p>Không gian luyện tập lập luận dành cho người trẻ Việt Nam.</p>
        </div>
      </footer>
    </main>
  );
}
