import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LinkedText } from "./linked-text";

describe("LinkedText", () => {
  it("renders long URLs as safe links that can wrap inside their container", () => {
    render(<LinkedText>Nguồn: https://www.unesco.org/mil4teachers/en/module4/unit5</LinkedText>);

    const link = screen.getByRole("link", { name: "https://www.unesco.org/mil4teachers/en/module4/unit5" });
    expect(link).toHaveAttribute("href", "https://www.unesco.org/mil4teachers/en/module4/unit5");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveClass("break-all");
  });
});
