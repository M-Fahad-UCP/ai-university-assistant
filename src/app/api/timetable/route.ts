import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getTimetableEntries,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
} from "@/lib/supabase/queries";
import { z } from "zod";

const timetableSchema = z.object({
  subject: z.string().min(1, "Subject is required").max(100),
  lecturer: z.string().max(100).optional(),
  room: z.string().max(50).optional(),
  day_of_week: z.enum([
    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
  ]),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  semester: z.string().max(50).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional().default("#6366f1"),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const entries = await getTimetableEntries(user.id);
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("[GET /api/timetable]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = timetableSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const entry = await createTimetableEntry(user.id, {
      ...parsed.data,
      lecturer: parsed.data.lecturer ?? null,
      room: parsed.data.room ?? null,
      semester: parsed.data.semester ?? null,
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/timetable]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) return NextResponse.json({ error: "Entry ID required" }, { status: 400 });

    const parsed = timetableSchema.partial().safeParse(updates);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    await updateTimetableEntry(id, parsed.data);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[PATCH /api/timetable]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Entry ID required" }, { status: 400 });

    await deleteTimetableEntry(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/timetable]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
