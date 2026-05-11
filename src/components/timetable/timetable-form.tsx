"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TimetableEntry } from "@/types";

const schema = z.object({
  subject: z.string().min(1, "Subject is required"),
  lecturer: z.string().optional(),
  room: z.string().optional(),
  day_of_week: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  semester: z.string().optional(),
  color: z.string().default("#6366f1"),
});

type FormData = z.infer<typeof schema>;

interface TimetableFormProps {
  initialData?: TimetableEntry;
  onSave: (data: Omit<TimetableEntry, "id" | "user_id" | "created_at" | "updated_at">) => void;
  onCancel: () => void;
}

const COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#ef4444",
  "#f97316", "#eab308", "#22c55e", "#06b6d4",
];

export function TimetableForm({ initialData, onSave, onCancel }: TimetableFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      subject: initialData?.subject ?? "",
      lecturer: initialData?.lecturer ?? "",
      room: initialData?.room ?? "",
      day_of_week: initialData?.day_of_week ?? "Monday",
      start_time: initialData?.start_time ?? "09:00",
      end_time: initialData?.end_time ?? "10:00",
      semester: initialData?.semester ?? "",
      color: initialData?.color ?? "#6366f1",
    },
  });

  const selectedColor = watch("color");

  const handleSave = (data: FormData) => {
    onSave({
      ...data,
      lecturer: data.lecturer ?? null,
      room: data.room ?? null,
      semester: data.semester ?? null,
    });
  };

  return (
    <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
      <h3 className="font-semibold">{initialData ? "Edit Class" : "Add Class"}</h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-muted-foreground mb-1 block">Subject *</label>
          <Input {...register("subject")} placeholder="e.g. Mathematics 101" />
          {errors.subject && <p className="text-xs text-destructive mt-1">{errors.subject.message}</p>}
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Day *</label>
          <select
            {...register("day_of_week")}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Room</label>
          <Input {...register("room")} placeholder="e.g. Room 204" />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Start Time *</label>
          <Input type="time" {...register("start_time")} />
          {errors.start_time && <p className="text-xs text-destructive mt-1">{errors.start_time.message}</p>}
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">End Time *</label>
          <Input type="time" {...register("end_time")} />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Lecturer</label>
          <Input {...register("lecturer")} placeholder="e.g. Dr. Smith" />
        </div>

        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Semester</label>
          <Input {...register("semester")} placeholder="e.g. Semester 1" />
        </div>

        <div className="col-span-2">
          <label className="text-xs text-muted-foreground mb-2 block">Color</label>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setValue("color", c)}
                className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  backgroundColor: c,
                  borderColor: selectedColor === c ? "#fff" : "transparent",
                  outline: selectedColor === c ? `2px solid ${c}` : "none",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting} size="sm">
          {isSubmitting ? "Saving..." : "Save Class"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
