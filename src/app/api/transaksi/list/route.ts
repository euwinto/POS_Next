import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    const pool = await connectDB();

    const result = await pool.request().query(`
      SELECT
        NoTransaksi,
        Tanggal,
        JenisPembayaran,
        TotalHarga,
        Bayar,
        Kembalian,
        Status
      FROM TrtransactionHdr
      ORDER BY Id DESC
    `);

    return NextResponse.json(result.recordset);
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: 500,
      }
    );
  }
}
