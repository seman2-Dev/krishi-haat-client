import { notFound } from "next/navigation";
import { PaymentOutcome } from "../../components/payment-outcome";

const outcomes = ["success", "fail", "cancel"];

export default async function PaymentOutcomePage({
  params,
  searchParams,
}: {
  params: Promise<{ outcome: string }>;
  searchParams: Promise<{ tranId?: string | string[] }>;
}) {
  const [{ outcome }, query] = await Promise.all([params, searchParams]);
  if (!outcomes.includes(outcome)) notFound();
  const tranId = typeof query.tranId === "string" ? query.tranId : "";
  return <PaymentOutcome outcome={outcome} tranId={tranId}/>;
}
