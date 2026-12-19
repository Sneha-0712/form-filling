import { getAdminSession } from "@/lib/auth";
import { isUuid, jsonError, parseRecordBody, serverError } from "@/lib/api";
import { deleteRecord, updateRecord } from "@/lib/records";

/** PUT /api/records/:id – update a record in place (admin only). */
export async function PUT(request: Request, ctx: RouteContext<"/api/records/[id]">) {
  if (!(await getAdminSession())) return jsonError("Please log in as admin.", 401);

  const { id } = await ctx.params;
  if (!isUuid(id)) return jsonError("Record not found.", 404);

  const parsed = await parseRecordBody(request);
  if (parsed.response) return parsed.response;

  try {
    const record = await updateRecord(id, parsed.data);
    if (!record) return jsonError("Record not found.", 404);
    return Response.json(record);
  } catch (error) {
    return serverError(error);
  }
}

/** DELETE /api/records/:id (admin only). */
export async function DELETE(_request: Request, ctx: RouteContext<"/api/records/[id]">) {
  if (!(await getAdminSession())) return jsonError("Please log in as admin.", 401);

  const { id } = await ctx.params;
  if (!isUuid(id)) return jsonError("Record not found.", 404);

  try {
    if (!(await deleteRecord(id))) return jsonError("Record not found.", 404);
    return new Response(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
