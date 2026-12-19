import { getAdminSession } from "@/lib/auth";
import { jsonError, parseRecordBody, serverError } from "@/lib/api";
import { createRecord, listRecords } from "@/lib/records";

export const dynamic = "force-dynamic";

/** GET /api/records – all records (admin only). */
export async function GET() {
  if (!(await getAdminSession())) return jsonError("Please log in as admin.", 401);

  try {
    return Response.json(await listRecords());
  } catch (error) {
    return serverError(error);
  }
}

/** POST /api/records – submit a new record (public: used by the form page). */
export async function POST(request: Request) {
  const parsed = await parseRecordBody(request);
  if (parsed.response) return parsed.response;

  try {
    return Response.json(await createRecord(parsed.data), { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
