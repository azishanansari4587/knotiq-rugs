"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteArtisan } from "@/actions/artisan";
import { Button } from "@/components/ui/button";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface DeleteArtisanButtonProps {
  id: string;
  name: string;
}

export default function DeleteArtisanButton({ id, name }: DeleteArtisanButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete artisan "${name}"?`)) return;

    setLoading(true);
    try {
      const res = await deleteArtisan(id);
      if (res.success) {
        toast.success(`Artisan "${name}" deleted successfully`);
        router.refresh();
      } else {
        toast.error(res.error || "Failed to delete artisan");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while deleting");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="destructive"
      size="sm"
      className="h-8 text-xs bg-rose-600 hover:bg-rose-700"
      onClick={handleDelete}
      disabled={loading}
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
    </Button>
  );
}
