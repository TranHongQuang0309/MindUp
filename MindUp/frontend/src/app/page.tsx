import {
  ArrowRight,
  BookOpenText,
  BrainCircuit,
  Compass,
  History,
  Layers3,
  ListTree,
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
    title: "Chủ đề để bắt đầu",
    description: "Chọn điều bạn quan tâm hoặc tự tạo nội dung riêng.",
  },
  {
    icon: ListTree,
    title: "Hướng dẫn khi cần",
    description: "Dùng cấu trúc gợi ý để phát triển ý mà không bị gò bó.",
  },
  {
    icon: History,
    title: "Lịch sử để nhìn lại",
    description: "Giữ từng phiên bản và nhận ra sự thay đổi theo thời gian.",
  },
];

const benefits = [
  {
    title: "Rõ hơn",
    description: "Biết mình muốn thể hiện điều gì.",
  },
  {
    title: "Chặt chẽ hơn",
    description: "Kết nối quan điểm với lý do và dẫn chứng.",
  },
  {
    title: "Đa chiều hơn",
    description: "Cân nhắc thêm những góc nhìn khác.",
  },
];

const steps = [
  {
    icon: BookOpenText,
    title: "Chọn chủ đề",
    description: "Từ thư viện MindUp hoặc nội dung của bạn.",
  },
  {
    icon: BrainCircuit,
    title: "Phát triển lập luận",
    description: "Sắp xếp ý, thêm lý do và dẫn chứng.",
  },
  {
    icon: History,
    title: "Nhìn lại và tiến bộ",
    description: "Lưu phiên bản và nhận ra điều đã thay đổi.",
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
        <div>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-extrabold tracking-[0.12em] text-white/75">
            HÀNH TRÌNH MỘT GÓC NHÌN
          </span>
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
            <a href="#trai-nghiem" className="hover:text-brand">
              Trải nghiệm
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
          <div className="studio-grid absolute inset-0 opacity-35" />
          <div className="absolute -left-28 top-36 size-72 rounded-full bg-butter/45 blur-3xl" />
          <div className="relative mx-auto max-w-5xl px-5 py-20 text-center sm:px-8 sm:py-28 lg:py-32">
            <div className="relative z-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-coral">
                MindUp
              </p>
              <h1 className="text-balance mx-auto mt-4 max-w-4xl font-display text-[clamp(3rem,7vw,6rem)] leading-[0.98] font-semibold tracking-[-0.055em] text-ink">
                Luyện tập <span className="text-brand">lập luận</span>
              </h1>
              <div
                className="mx-auto mt-6 h-1.5 w-20 rounded-full bg-coral"
                aria-hidden="true"
              />
              <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-ink-secondary sm:text-lg">
                Sắp xếp ý tưởng, phát triển quan điểm và nhìn lại tiến bộ theo
                cách của bạn.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <LandingAccountActions variant="hero" />
                <a
                  href="#trai-nghiem"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-6 py-3 text-sm font-bold text-ink transition-colors hover:bg-warm"
                >
                  Khám phá MindUp <ArrowRight className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section
          id="trai-nghiem"
          className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-24"
        >
          <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-16">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">
                MindUp giúp bạn thế nào?
              </p>
              <h2 className="text-balance mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-[-0.04em] text-ink sm:text-5xl">
                Từ ý tưởng rời rạc đến quan điểm rõ ràng.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-8 text-ink-secondary">
                Mỗi phiên là một hành trình ngắn để bạn sắp xếp điều đang nghĩ.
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
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-18 sm:px-8 sm:py-24 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
            <ProductPreview />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand">
                Một phiên luyện tập
              </p>
              <h2 className="text-balance mt-4 font-display text-4xl font-semibold leading-[1.12] tracking-[-0.04em] text-ink sm:text-5xl">
                Quy trình định hướng hỗ trợ lập luận.
              </h2>
              <div className="mt-8 space-y-5">
                {features.map(({ icon: Icon, title, description }) => (
                  <article key={title} className="group flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-transform duration-300 motion-safe:group-hover:scale-110">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <h3 className="font-extrabold text-ink">{title}</h3>
                      <p className="mt-1 text-sm leading-6 text-ink-secondary">
                        {description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="loi-ich"
          className="relative overflow-hidden bg-ink text-white"
        >
          <div className="studio-grid absolute inset-0 opacity-[0.07]" />
          <div className="relative mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-butter">
                Điều thay đổi sau mỗi lần luyện tập
              </p>
              <h2 className="text-balance mt-4 font-display text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
                Tiến bộ theo cách bạn có thể nhìn thấy.
              </h2>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {benefits.map(({ title, description }, index) => (
                <article
                  key={title}
                  className="group rounded-3xl border border-white/12 bg-white/[0.055] p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white/[0.09] sm:p-7"
                >
                  <span className="font-display text-4xl font-semibold text-white/20 transition-colors group-hover:text-butter">
                    0{index + 1}
                  </span>
                  <h3 className="mt-8 font-display text-3xl font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-white/65">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="cach-hoat-dong" className="border-b border-line bg-canvas">
          <div className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-24">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-coral">
                  Cách bắt đầu
                </p>
                <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
                  Chỉ ba bước.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-7 text-ink-secondary">
                Không cần chuẩn bị cầu kỳ. Hãy chọn điều bạn quan tâm và bắt
                đầu.
              </p>
            </div>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <li
                  key={title}
                  className="group relative overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-transform duration-300 motion-safe:group-hover:rotate-3 motion-safe:group-hover:scale-110">
                    <Icon className="size-5" />
                  </span>
                  <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-line">
                    0{index + 1}
                  </span>
                  <h3 className="mt-8 text-lg font-extrabold text-ink">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink-secondary">
                    {description}
                  </p>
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
                Một phiên đầu tiên
              </p>
              <h2 className="text-balance mx-auto mt-4 max-w-2xl font-display text-4xl leading-tight font-semibold tracking-[-0.04em] sm:text-5xl">
                Thử một chủ đề ngay hôm nay.
              </h2>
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
              <a href="#trai-nghiem" className="hover:text-brand">
                Trải nghiệm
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
