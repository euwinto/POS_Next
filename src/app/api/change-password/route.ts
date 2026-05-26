import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({
        success: false,
        message: "Unauthorized",
      });
    }

    const body = await req.json();

    const { oldPassword, newPassword } = body;

    const pool = await connectDB();

    const result = await pool.request().input("Username", session.user.username)
      .query(`
        SELECT *
        FROM UserID
        WHERE Username = @Username
      `);

    const user = result.recordset[0];

    if (!user) {
      return NextResponse.json({
        success: false,
        message: "User tidak ditemukan",
      });
    }

    const validPassword = await bcrypt.compare(oldPassword, user.Password);

    if (!validPassword) {
      return NextResponse.json({
        success: false,
        message: "Password lama salah",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool
      .request()
      .input("Username", session.user.username)
      .input("Password", hashedPassword).query(`
        UPDATE UserID
        SET
          Password = @Password,
          MustChangePassword = 0
        WHERE Username = @Username
      `);

    await pool.request().input("SessionToken", session.user.sessionToken)
      .query(`
    UPDATE HsUserID
    SET
      LogoutTime = GETDATE(),
      StatusLogin = 'PASSWORD CHANGED'
    WHERE SessionToken = @SessionToken
  `);

    return NextResponse.json({
      success: true,
      message: "Password berhasil diganti",
      forceLogout: true,
    });
  } catch (err) {
    console.error(err);

    return NextResponse.json({
      success: false,
      message: "Server Error",
    });
  }
}
