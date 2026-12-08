import {
  ArrowRight,
  BookOpenText,
  BrainCircuit,
  Check,
  CheckCircle2,
  Compass,
  History,
  Layers3,
  ListTree,
  MessageCircleQuestion,
  Mic2,
  Route,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { MindUpLogo } from "@/components/brand/mindup-logo";
import { LandingAccountActions } from "@/components/landing/landing-account-actions";

const challenges = [
  {
    icon: Layers3,
    title: "Ý tưởng còn rời rạc",
  },
  {
    icon: Target,
    title: "Chưa biết bắt đầu từ đâu",
  },
  {
    icon: TrendingUp,
    title: "Khó nhận ra sự tiến bộ",
  },
];

const features = [
  {
    icon: Compass,
    title: "Chủ đề đa dạng",
    description:
      "Chọn nội dung phù hợp với điều bạn quan tâm và khoảng thời gian đang có.",
  },
  {
    icon: ListTree,
    title: "Cấu trúc dễ theo dõi",
    description:
      "Các bước gợi ý giúp bạn xây dựng quan điểm có lý do và dẫn chứng rõ ràng hơn.",
  },
  {
    icon: Mic2,
    title: "Nhiều cách luyện tập",
    description:
      "Soạn bài, thu âm hoặc kết hợp cả hai theo cách bạn cảm thấy thoải mái.",
  },
  {
    icon: MessageCircleQuestion,
    title: "Câu hỏi mở rộng góc nhìn",
    description: "Khám phá những khía cạnh mới từ chính phiên bản bạn đã lưu.",
  },
];

const benefits = [
  {
    title: "Suy nghĩ có hệ thống hơn",
    description:
      "Biết cách xác định luận điểm, lý do và dẫn chứng thay vì chỉ nêu cảm nhận.",
  },
  {
    title: "Tự tin bảo vệ quan điểm",
    description:
      "Diễn đạt ý kiến rõ ràng hơn trong học tập, thảo luận và giao tiếp hằng ngày.",
  },
  {
    title: "Hình thành thói quen nhìn đa chiều",
    description:
      "Chủ động xem xét giả định, phản biện và những góc nhìn khác trước khi kết luận.",
  },
];

const steps = [
  {
    icon: BookOpenText,
    title: "Chọn một chủ đề",
    description:
      "Bắt đầu từ thư viện MindUp hoặc nội dung do chính bạn chuẩn bị.",
  },
  {
    icon: BrainCircuit,
    title: "Phát triển lập luận",
    description:
      "Sử dụng cấu trúc gợi ý, ghi chú và nguồn tham khảo để làm rõ quan điểm.",
  },
  {
    icon: History,
    title: "Nhìn lại và tiến bộ",
    description:
      "Lưu từng phiên bản, khám phá câu hỏi mới và tiếp tục hoàn thiện theo thời gian.",
  },
];

function ProductPreview() {
  return (
    <div className="paper-shadow relative rounded-[2rem] border border-line bg-surface p-3 sm:p-4">
      <div className="flex items-center justify-between border-b border-line px-2 pb-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-coral" />
          <span className="size-2.5 rounded-full bg-butter" />
          <span className="size-2.5 rounded-full bg-brand-border" />
        </div>
        <span className="text-[11px] font-bold text-ink-muted">
          Không gian luyện tập
        </span>
      </div>
      <div className="rounded-[1.4rem] bg-canvas p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-[11px] font-bold text-brand">
            CHỦ ĐỀ HÔM NAY
          </span>
        </div>
        <h2 className="text-balance mt-5 font-display text-2xl font-semibold leading-[1.25] text-ink sm:text-3xl">
          Điều gì làm nên một quan điểm thuyết phục?
        </h2>
        <p className="mt-3 text-sm leading-6 text-ink-secondary">
          Khám phá cách một luận điểm trở nên rõ ràng, có cơ sở và đáng để người
          khác cân nhắc.
        </p>
        <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-ink-secondary">
          {["Tìm hiểu", "Lập luận", "Nhìn lại"].map((item, index) => (
            <div
              key={item}
              className={`rounded-xl border px-2 py-3 ${index === 1 ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface"}`}
            >
              <span className="mx-auto mb-1.5 flex size-6 items-center justify-center rounded-full bg-white text-[10px] shadow-sm">
                {index + 1}
              </span>
              {item}
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e4cf86] bg-butter/65 p-4">
            <p className="text-xs font-extrabold text-butter-ink">
              KHUNG GỢI Ý
            </p>
            <p className="mt-2 text-sm font-semibold leading-6 text-ink">
              Quan điểm → Lý do → Dẫn chứng
            </p>
          </div>
          <div className="rounded-2xl border border-[#d7cff3] bg-lavender/70 p-4">
            <p className="text-xs font-extrabold text-lavender-ink">
              GÓC NHÌN MỚI
            </p>
            <p className="mt-2 text-sm font-semibold leading-6 text-ink">
              Có giả định nào bạn chưa xem xét?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ThoughtJourney() {
  return (
    <div className="group relative overflow-hidden rounded-[2rem] bg-ink p-5 text-white shadow-[0_24px_70px_rgba(24,38,58,0.18)] sm:p-8">
      <div className="studio-grid absolute inset-0 opacity-[0.08]" />
      <div className="absolute -right-16 -top-20 size-64 rounded-full bg-brand/50 blur-3xl transition-transform duration-700 motion-safe:group-hover:scale-110" />
      <div className="absolute -bottom-24 -left-14 size-64 rounded-full bg-coral/35 blur-3xl transition-transform duration-700 motion-safe:group-hover:scale-110" />

      <div className="relative">
        <div className="flex items-center justify-between gap-4">
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-extrabold tracking-[0.12em] text-white/75">
            HÀNH TRÌNH MỘT GÓC NHÌN
          </span>
          <Sparkles className="size-5 text-butter" aria-hidden="true" />
        </div>

        <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-white/15 bg-white/[0.08] p-4 text-center backdrop-blur-sm transition-transform duration-300 motion-safe:group-hover:-translate-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/55">
            Bắt đầu từ
          </p>
          <p className="mt-1 font-display text-2xl font-semibold">
            Một suy nghĩ ban đầu
          </p>
        </div>

        <div className="mx-auto flex h-10 w-px bg-gradient-to-b from-white/40 to-brand-border" />

        <div className="grid gap-2.5 sm:grid-cols-3">
          {["Đặt câu hỏi", "Sắp xếp lý do", "Nhìn từ phía khác"].map(
            (item, index) => (
              <div
                key={item}
                className="rounded-2xl border border-white/12 bg-white/[0.07] px-3 py-4 text-center text-sm font-bold text-white/85 transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.12]"
              >
                <span
                  className={`mx-auto mb-2 flex size-8 items-center justify-center rounded-full text-xs font-extrabold ${
                    index === 0
                      ? "bg-butter text-butter-ink"
                      : index === 1
                        ? "bg-brand-soft text-brand"
                        : "bg-lavender text-lavender-ink"
                  }`}
                >
                  {index + 1}
                </span>
                {item}
              </div>
            ),
          )}
        </div>

        <div className="mx-auto flex h-10 w-px bg-gradient-to-b from-coral/70 to-coral" />

        <div className="rounded-2xl bg-coral px-5 py-4 text-center shadow-lg shadow-black/10 transition-transform duration-300 motion-safe:group-hover:translate-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/70">
            Sau mỗi lần luyện tập
          </p>
          <p className="mt-1 font-display text-2xl font-semibold">
            Quan điểm rõ ràng, có cơ sở
          </p>
        </div>
      </div>
    </div>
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
            <a href="#van-de" className="hover:text-brand">
              Vì sao cần MindUp?
            </a>
            <a href="#loi-ich" className="hover:text-brand">
              Lợi ích
            </a>
            <a href="#cach-hoat-dong" className="hover:text-brand">
              Cách hoạt động
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <LandingAccountActions variant="header" />
          </div>
        </div>
      </header>
      <main>
        <section className="relative overflow-hidden border-b border-line">
          <div className="studio-grid absolute inset-y-0 right-0 hidden w-[48%] opacity-60 lg:block" />
          <div className="absolute -left-28 top-36 size-72 rounded-full bg-butter/35 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
            <div className="relative z-10">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand">
                <Sparkles className="size-3.5" />
                Không gian luyện tập tư duy và lập luận
              </div>
              <h1 className="max-w-2xl font-display text-[clamp(2.75rem,4.6vw,4.25rem)] leading-[1.06] font-semibold tracking-[-0.045em] text-ink">
                <span className="block">MindUp</span>
                <span className="mt-1 block text-brand">
                  Luyện tập lập luận
                </span>
              </h1>
              <div
                className="mt-5 h-1.5 w-140 rounded-full bg-coral"
                aria-hidden="true"
              />
              <p className="mt-7 max-w-xl text-base leading-8 text-ink-secondary sm:text-lg">
                MindUp giúp bạn sắp xếp ý tưởng, xây dựng lập luận — để tự tin
                hơn trong học tập, thảo luận và giao tiếp hằng ngày.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <LandingAccountActions variant="hero" />
                <a
                  href="#cach-hoat-dong"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-warm"
                >
                  MindUp hỗ trợ thế nào? <ArrowRight className="size-4" />
                </a>
              </div>
              <div className="mt-8 flex max-w-2xl flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-ink-secondary">
                {[
                  "Sắp xếp ý mạch lạc",
                  "Mở rộng góc nhìn",
                  "Theo dõi tiến bộ",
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
            <div className="relative mx-auto w-full max-w-2xl">
              <div className="absolute -top-10 right-4 -z-10 size-60 rounded-full bg-butter/65 blur-3xl" />
              <div className="absolute -bottom-10 left-8 -z-10 size-56 rounded-full bg-lavender/70 blur-3xl" />
              <ProductPreview />
            </div>
          </div>
        </section>
        <section
          id="van-de"
          className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-24"
        >
          <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">
                Vì sao cần MindUp?
              </p>
              <h2 className="text-balance mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-[-0.04em] text-ink sm:text-5xl">
                Ý tưởng tốt cần một cách phát triển rõ ràng.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-8 text-ink-secondary">
                MindUp giúp bạn biến một suy nghĩ ban đầu thành quan điểm mạch
                lạc qua những bước luyện tập ngắn, dễ theo dõi.
              </p>
              <div className="mt-7 space-y-3">
                {challenges.map(({ icon: Icon, title }) => (
                  <div
                    key={title}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5 transition duration-200 hover:translate-x-1 hover:border-brand-border hover:shadow-sm"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-coral-soft text-coral">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-sm font-bold text-ink">{title}</span>
                  </div>
                ))}
              </div>
            </div>
            <ThoughtJourney />
          </div>
        </section>

        <section id="tinh-nang" className="border-y border-line bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">
                MindUp đồng hành cùng bạn
              </p>
              <h2 className="text-balance mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-[-0.04em] text-ink sm:text-5xl">
                Một quy trình luyện tập có định hướng, nhưng vẫn là góc nhìn của
                riêng bạn.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-ink-secondary">
                MindUp cung cấp chủ đề, khung hướng dẫn và công cụ nhìn lại để
                hỗ trợ bạn phát triển kỹ năng qua từng phiên.
              </p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {features.map(({ icon: Icon, title, description }, index) => (
                <article
                  key={title}
                  className={`rounded-3xl border p-6 sm:p-7 ${index === 3 ? "border-[#d7cff3] bg-lavender/55" : "border-line bg-canvas"}`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${index === 3 ? "bg-white/75 text-lavender-ink" : "bg-brand-soft text-brand"}`}
                    >
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold text-ink">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-ink-secondary">
                        {description}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="loi-ich"
          className="relative overflow-hidden bg-ink text-white"
        >
          <div className="studio-grid absolute inset-0 opacity-[0.07]" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-18 sm:px-8 sm:py-24 lg:grid-cols-[0.78fr_1.22fr] lg:items-center">
            <div>
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-coral">
                <TrendingUp className="size-6" />
              </span>
              <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-butter">
                Điều bạn nhận được
              </p>
              <h2 className="text-balance mt-3 font-display text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
                Bạn đang xây dựng một kỹ năng lâu dài.
              </h2>
            </div>
            <div className="space-y-3">
              {benefits.map(({ title, description }) => (
                <article
                  key={title}
                  className="flex gap-4 rounded-2xl border border-white/12 bg-white/[0.055] p-5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-butter">
                    <CheckCircle2 className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-white">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-white/65">
                      {description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="cach-hoat-dong" className="border-b border-line bg-canvas">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-18 sm:px-8 sm:py-24 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
            <div>
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-brand text-white">
                <Route className="size-6" />
              </span>
              <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-coral">
                Cách MindUp hoạt động
              </p>
              <h2 className="text-balance mt-2 font-display text-4xl leading-tight font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
                Quy trình luyện tập định hướng phát triển kỹ năng của bạn.
              </h2>
            </div>
            <ol className="space-y-3">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <li
                  key={title}
                  className="flex gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sm"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">
                      <span className="mr-2 text-coral">0{index + 1}</span>
                      {title}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-ink-secondary">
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
                Bắt đầu xây dựng kỹ năng từ hôm nay
              </p>
              <h2 className="text-balance mx-auto mt-4 max-w-2xl font-display text-4xl leading-tight font-semibold tracking-[-0.04em] sm:text-5xl">
                Mỗi quan điểm rõ ràng đều bắt đầu từ một lần luyện tập.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
                Khám phá một chủ đề phù hợp, luyện tập theo nhịp của bạn và nhìn
                lại sự tiến bộ qua từng phiên.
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
              Không gian giúp bạn rèn luyện tư duy lập luận, mở rộng góc nhìn và
              tự tin hơn.
            </p>
          </div>
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-ink">
              Khám phá
            </h2>
            <nav className="mt-3 flex flex-col items-start gap-2 text-sm text-ink-secondary">
              <a href="#van-de" className="hover:text-brand">
                Vì sao cần MindUp?
              </a>
              <a href="#loi-ich" className="hover:text-brand">
                Lợi ích
              </a>
              <a href="#cach-hoat-dong" className="hover:text-brand">
                Cách hoạt động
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
            MindUp · Luyện tư duy rõ ràng, xây dựng quan điểm vững vàng.
          </p>
        </div>
      </footer>
    </div>
  );
}
