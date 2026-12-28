const whole = new Intl.NumberFormat('en-US')

/** 23541 -> "23,541" */
export function formatAmount(amount: number) {
  return whole.format(amount)
}
