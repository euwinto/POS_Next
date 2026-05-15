import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const pool = await connectDB();

    // HEADER
    const headerResult = await pool.request().query(`
      SELECT
        NoTransaksi,
        CONVERT(varchar, Tanggal, 120) as Tanggal,
        TotalHarga,
        Bayar,
        Kembalian,
        JenisPembayaran,
        Status
      FROM TrtransactionHdr
      WHERE NoTransaksi = '${params.id}'
    `);

    // DETAIL
    const detailResult = await pool.request().query(`
      SELECT
        d.KodeBarang,
        p.NamaBarang,
        d.Qty,
        d.Harga,
        d.Subtotal
      FROM TrtransactionDtl d
      LEFT JOIN MsProduk p
        ON p.KodeBarang = d.KodeBarang
      WHERE d.NoTransaksi = '${params.id}'
    `);

    return NextResponse.json({
      header: headerResult.recordset[0],
      detail: detailResult.recordset,
    });
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      {
        success: false,
      },
      { status: 500 }
    );
  }
}
