import { BookMarked } from "lucide-react";
import { FeaturePlaceholder } from "@/components/layout/feature-placeholder";
export default function AdminContentsPage() { return <FeaturePlaceholder eyebrow="Quản trị" title="Nội dung dùng chung" description="Màn hình quản trị nội dung shared sẽ được tích hợp theo API admin; nội dung private không xuất hiện tại đây." icon={<BookMarked className="size-5"/>}/>; }
