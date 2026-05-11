import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateAssignmentIdeas, generateReportOutline } from "@/lib/ai/assignment-service";
import { getAssignments, createAssignment, updateAssignment } from "@/lib/supabase/queries";
import { z } from "zod";

const assignmentSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  subject: z.string().max(100).optional(),
  due_date: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  ai_suggestions: z.string().optional(),
});

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const assignments = await getAssignments(user.id);
    return NextResponse.json({ assignments });
  } catch (error) {
    console.error("[GET /api/assignment]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const parsed = assignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const assignment = await createAssignment(user.id, {
      ...parsed.data,
      description: parsed.data.description ?? null,
      subject: parsed.data.subject ?? null,
      due_date: parsed.data.due_date ?? null,
      ai_suggestions: parsed.data.ai_suggestions ?? null,
    });
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/assignment]", error);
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
    if (!id) return NextResponse.json({ error: "Assignment ID required" }, { status: 400 });

    await updateAssignment(id, updates);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[PATCH /api/assignment]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Generate AI ideas for an assignment
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { action, subject, level, description, title } = body;

    if (action === "generate-ideas") {
      const ideas = await generateAssignmentIdeas({ subject, level, description });
      return NextResponse.json({ ideas });
    }

    if (action === "generate-outline") {
      const outline = await generateReportOutline(title, subject, description);
      return NextResponse.json({ outline });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("[PUT /api/assignment]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
