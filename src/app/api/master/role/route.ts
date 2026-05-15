import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    const pool = await connectDB();

    const result = await pool.request().query(`
      SELECT
        ID,
        RoleCode,
        RoleName,
        IsActive
      FROM MsRole
      ORDER BY RoleCode ASC
    `);

    return NextResponse.json({
      success: true,
      data: result.recordset,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Server Error",
      },
      {
        status: 500,
      }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const pool = await connectDB();

    // CHECK DUPLICATE
    const check = await pool.request().input("RoleCode", body.RoleCode).query(`
        SELECT *
        FROM MsRole
        WHERE RoleCode = @RoleCode
      `);

    if (check.recordset.length > 0) {
      return NextResponse.json({
        success: false,
        message: "Role sudah ada",
      });
    }

    // INSERT
    await pool
      .request()
      .input("RoleCode", body.RoleCode)
      .input("RoleName", body.RoleName)
      .input("IsActive", body.IsActive ?? true).query(`
        INSERT INTO MsRole
        (
          RoleCode,
          RoleName,
          IsActive
        )
        VALUES
        (
          @RoleCode,
          @RoleName,
          @IsActive
        )
      `);

    return NextResponse.json({
      success: true,
      message: "Role berhasil disimpan",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Server Error",
      },
      {
        status: 500,
      }
    );
  }
}
