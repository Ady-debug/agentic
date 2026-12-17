export default function repaymentTerm(balance: number, amount: number): number {
  return Math.ceil(balance / amount);
}
