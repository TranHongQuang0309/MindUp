import { UsersRound } from "lucide-react";
import { FeaturePlaceholder } from "@/components/layout/feature-placeholder";
export default function AdminUsersPage() { return <FeaturePlaceholder eyebrow="Quản trị" title="Tài khoản người dùng" description="Màn hình sẽ hỗ trợ danh sách, tìm kiếm, lọc và khóa hoặc mở khóa tài khoản user theo contract backend." icon={<UsersRound className="size-5"/>}/>; }
