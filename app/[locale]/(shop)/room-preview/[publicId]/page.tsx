import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRoomPreviewStatus } from "@/lib/room-preview/service";
import RoomPreviewStatusClient from "@/components/room-preview/RoomPreviewStatusClient";

export const metadata: Metadata = {
  title: "Room Preview Status | Knotiq Rugs",
  description: "Track your room visualisation preview status and send your room photo.",
  robots: {
    index: false,
    follow: false,
  },
};

interface RoomPreviewPageProps {
  params: Promise<{
    publicId: string;
    locale?: string;
  }>;
  searchParams: Promise<{
    token?: string;
  }>;
}

export default async function RoomPreviewStatusPage({
  params,
  searchParams,
}: RoomPreviewPageProps) {
  const { publicId } = await params;
  const { token } = await searchParams;

  if (!publicId || !token) {
    notFound();
  }

  const initialData = await getRoomPreviewStatus({
    publicId,
    accessToken: token,
  });

  if (!initialData) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-bg py-10 sm:py-16 px-4 sm:px-6 lg:px-8 text-ink">
      <div className="max-w-2xl mx-auto">
        <RoomPreviewStatusClient initialData={initialData} token={token} />
      </div>
    </div>
  );
}
