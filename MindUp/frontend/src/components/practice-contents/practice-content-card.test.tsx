import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PracticeContentCard } from "./practice-content-card";

const content = {
  id: 7,
  title: "Sinh viên có nên đi làm thêm?",
  description: "Trình bày quan điểm và lý do của bạn.",
  guidance: "Cân nhắc thời gian và sức khỏe.",
  scope: "shared" as const,
  status: "available" as const,
  creator: { id: 2, full_name: "Quản trị MindUp" },
  created_at: "2026-11-30T10:00:00.000000Z",
  updated_at: "2026-11-30T10:00:00.000000Z",
};

describe("PracticeContentCard", () => {
  it("renders real API fields and links to the detail route", () => {
    render(<PracticeContentCard content={content} detailBasePath="/luyen-tap" />);

    expect(screen.getByRole("heading", { name: content.title })).toBeInTheDocument();
    expect(screen.getByText(content.description)).toBeInTheDocument();
    expect(screen.getByText(content.creator.full_name)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: `Xem chi tiết: ${content.title}` })).toHaveAttribute("href", "/luyen-tap/7");
  });
});
