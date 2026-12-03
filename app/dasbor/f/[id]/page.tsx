import { redirect } from "next/navigation";
export default function Arah({ params }: { params: { id: string } }) { redirect(`/dasbor/f/${params.id}/tanggapan`); }
