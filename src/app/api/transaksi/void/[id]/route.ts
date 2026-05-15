import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const pool = await connectDB();

    // cek transaksi
    const cek = await pool.request().input("NoTransaksi", params.id).query(`
      SELECT *
      FROM TrtransactionHdr
      WHERE NoTransaksi = @NoTransaksi
    `);

    if (cek.recordset.length === 0) {
      return NextResponse.json({
        success: false,
        message: "Transaksi tidak ditemukan",
      });
    }

    // sudah void?
    if (cek.recordset[0].Status === "VOID") {
      return NextResponse.json({
        success: false,
        message: "Transaksi sudah VOID",
      });
    }

    // update status
    await pool.request().input("NoTransaksi", params.id).query(`
      UPDATE TrtransactionHdr
      SET
        Status = 'VOID',
        WaktuDiubah = GETDATE()
      WHERE NoTransaksi = @NoTransaksi
    `);

    return NextResponse.json({
      success: true,
    });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json({
      success: false,
      message: error.message,
    });
  }
}
