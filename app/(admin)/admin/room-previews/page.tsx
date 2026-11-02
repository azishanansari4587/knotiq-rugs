import { Metadata } from "next";
import { getRoomPreviewsAdmin } from "@/actions/admin-room-preview";
import RoomPreviewsAdminClient from "@/components/admin/room-preview/RoomPreviewsAdminClient";

export const metadata: Metadata = {
  title: "Room Preview Queue | Knotiq Rugs Admin",
  description: "Interior design studio queue for bespoke 3D room visualization requests.",
};

interface AdminRoomPreviewsPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
  }>;
}

export default async function AdminRoomPreviewsPage({
  searchParams,
}: AdminRoomPreviewsPageProps) {
  const { status, search } = await searchParams;

  const initialData = await getRoomPreviewsAdmin({
    status,
    search,
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <RoomPreviewsAdminClient
        initialData={initialData}
        initialFilter={{ status, search }}
      />
    </div>
  );
}

