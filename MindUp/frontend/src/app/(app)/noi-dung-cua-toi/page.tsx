import { FolderHeart } from "lucide-react";
import { FeaturePlaceholder } from "@/components/layout/feature-placeholder";
export default function PersonalContentsPage() { return <FeaturePlaceholder eyebrow="Thư viện cá nhân" title="Nội dung của tôi" description="Quản lý các nội dung luyện tập riêng do bạn tạo, không trộn với nội dung dùng chung." icon={<FolderHeart className="size-5"/>}/>; }
