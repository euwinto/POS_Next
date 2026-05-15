import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    const role = session?.user?.role;

    const pool = await connectDB();

    const result = await pool.request().input("Role", role).query(`
        SELECT
          mm.*
        FROM MsMenu mm
        INNER JOIN RoleMenu rm
          ON mm.MenuCode = rm.MenuCode
        WHERE
          rm.RoleName = @Role
          AND mm.IsActive = 1
          AND rm.CanView = 1
        ORDER BY
          ISNULL(mm.ParentID, mm.ID),
          mm.ParentID,
          mm.Sort ASC
      `);

    return NextResponse.json({
      success: true,
      data: result.recordset,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json({
      success: false,
      data: [],
    });
  }
}
