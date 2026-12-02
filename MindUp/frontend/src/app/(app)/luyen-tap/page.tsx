import { BookOpenText } from "lucide-react";
import { FeaturePlaceholder } from "@/components/layout/feature-placeholder";
export default function PracticePage() { return <FeaturePlaceholder eyebrow="Luyện tập" title="Chọn nội dung" description="Màn hình này sẽ tải từng trang nội dung từ API và chỉ tạo phiên khi bạn xác nhận bắt đầu." icon={<BookOpenText className="size-5"/>}/>; }
