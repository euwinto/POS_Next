import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const role = req.nextUrl.searchParams.get("role");

    const pool = await connectDB();

    const result = await pool.request().input("RoleName", role).query(`
       SELECT *
FROM (
  SELECT
    mm.ID,
    mm.MenuCode,
    mm.MenuName,
    mm.ParentID,
    mm.Sort,

    ISNULL(rm.CanView, 0) AS CanView,
    ISNULL(rm.CanAdd, 0) AS CanAdd,
    ISNULL(rm.CanEdit, 0) AS CanEdit,
    ISNULL(rm.CanDelete, 0) AS CanDelete

  FROM MsMenu mm
  LEFT JOIN RoleMenu rm
    ON mm.MenuCode = rm.MenuCode
    AND rm.RoleName = @RoleName
) x

ORDER BY
  CASE
    WHEN x.ParentID IS NULL THEN x.ID
    ELSE x.ParentID
  END,
  x.ParentID,
  x.Sort
      `);

    return NextResponse.json({
      success: true,
      data: result.recordset,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json({
      success: false,
      message: "Server Error",
    });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { RoleName, permissions } = body;

    const pool = await connectDB();

    // DELETE OLD
    await pool.request().input("RoleName", RoleName).query(`
      DELETE FROM RoleMenu
      WHERE RoleName = @RoleName
    `);

    // INSERT NEW
    for (const item of permissions) {
      await pool
        .request()
        .input("RoleName", RoleName)
        .input("MenuCode", item.MenuCode)
        .input("CanView", item.CanView)
        .input("CanAdd", item.CanAdd)
        .input("CanEdit", item.CanEdit)
        .input("CanDelete", item.CanDelete).query(`
          INSERT INTO RoleMenu
          (
            RoleName,
            MenuCode,
            CanView,
            CanAdd,
            CanEdit,
            CanDelete
          )
          VALUES
          (
            @RoleName,
            @MenuCode,
            @CanView,
            @CanAdd,
            @CanEdit,
            @CanDelete
          )
        `);
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json({
      success: false,
      message: "Server Error",
    });
  }
}
