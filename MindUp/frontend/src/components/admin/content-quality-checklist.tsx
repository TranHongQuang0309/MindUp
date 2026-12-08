export const contentQualityChecklistItems = [
  { key: "title_is_neutral", label: "Tiêu đề rõ ràng, trung lập và có thể lập luận từ nhiều hướng." },
  { key: "context_is_accurate", label: "Bối cảnh và dữ kiện đã được kiểm tra, không chứa thông tin lỗi thời." },
  { key: "guidance_supports_thinking", label: "Gợi ý hỗ trợ suy nghĩ nhưng không đưa sẵn kết luận hoặc viết bài thay." },
  { key: "classification_is_appropriate", label: "Chủ đề, cấu trúc lập luận và thời lượng phù hợp với nội dung." },
  { key: "sources_are_verified", label: "Nguồn đã được kiểm tra hoặc nội dung này không cần nguồn bên ngoài." },
  { key: "language_and_rights_are_safe", label: "Ngôn ngữ phù hợp, không lộ dữ liệu cá nhân và không sao chép nội dung có bản quyền." },
] as const;

export type ContentQualityChecklistKey = (typeof contentQualityChecklistItems)[number]["key"];
export type ContentQualityChecklist = Record<ContentQualityChecklistKey, boolean>;

export const emptyContentQualityChecklist = (): ContentQualityChecklist => ({
  title_is_neutral: false,
  context_is_accurate: false,
  guidance_supports_thinking: false,
  classification_is_appropriate: false,
  sources_are_verified: false,
  language_and_rights_are_safe: false,
});

export function ContentQualityChecklistFields({ value, onChange, disabled, error }: {
  value: ContentQualityChecklist;
  onChange: (value: ContentQualityChecklist) => void;
  disabled?: boolean;
  error?: string;
}) {
  return (
    <fieldset className="rounded-2xl border border-line bg-guidance/40 p-4" disabled={disabled}>
      <legend className="px-1 text-sm font-bold text-ink">Checklist trước khi cung cấp</legend>
      <p className="mt-1 text-xs leading-5 text-ink-muted">Xác nhận lại chất lượng nội dung trước mỗi lần tạo, cập nhật hoặc khôi phục.</p>
      <div className="mt-3 space-y-3">
        {contentQualityChecklistItems.map((item) => (
          <label key={item.key} className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-ink-secondary">
            <input
              type="checkbox"
              checked={value[item.key]}
              onChange={(event) => onChange({ ...value, [item.key]: event.target.checked })}
              className="mt-1 size-4 shrink-0 accent-brand"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="mt-3 text-xs font-semibold text-danger" role="alert">{error}</p>}
    </fieldset>
  );
}
