import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./dialog";

function StatefulDialog({ onClose }: { onClose: () => void }) {
  const [value, setValue] = useState("");
  return <Dialog open title="Tạo chủ đề" onClose={() => onClose()}>
    <label htmlFor="topic-name">Tên chủ đề</label>
    <input id="topic-name" value={value} onChange={(event) => setValue(event.target.value)} />
  </Dialog>;
}

describe("Dialog", () => {
  it("keeps focus in a field when controlled input rerenders the dialog", async () => {
    render(<StatefulDialog onClose={vi.fn()} />);
    const input = screen.getByLabelText("Tên chủ đề");
    expect(input).toHaveFocus();

    fireEvent.change(input, { target: { value: "Giáo dục" } });

    await waitFor(() => expect(input).toHaveFocus());
    expect(input).toHaveValue("Giáo dục");
    expect(screen.getByRole("button", { name: "Đóng hộp thoại" })).not.toHaveFocus();
  });
});
