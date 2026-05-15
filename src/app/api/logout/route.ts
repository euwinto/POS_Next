// import { cookies } from "next/headers";

// export async function POST() {
//   cookies().delete("session_user");

//   return Response.json({
//     success: true,
//   });
// }

import { connectDB } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST() {
  try {
    const session: any = await getServerSession(authOptions);

    if (!session) {
      return Response.json({
        success: false,
        message: "Session tidak ditemukan",
      });
    }

    const pool = await connectDB();

    await pool
      .request()
      .input("Username", session.user.username)
      .input("SessionToken", session.user.sessionToken).query(`
        UPDATE HsUserID
        SET LogoutTime = GETDATE()
        WHERE Username = @Username
        AND SessionToken = @SessionToken
      `);

    return Response.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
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
