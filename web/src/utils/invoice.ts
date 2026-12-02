// Helper functions to calculate invoice amounts.

/**
 * Calculate electricity cost of a given period based on meter readings and price per kilowatt-hour.
 * @param oldReading - Meter reading at the start of the period
 * @param newReading - Meter reading at the end of the period
 * @param pricePerKwh - Price per kilowatt-hour
 * @returns - The total electricity cost for the period
 * @throws - Throws an error if the old reading is greater than the new reading
 */
export function calculateElectricityCost(
  oldReading: number,
  newReading: number,
  pricePerKwh: number,
): number {
  if (oldReading > newReading) {
    throw new Error("Old reading cannot be greater than new reading");
  }
  return (newReading - oldReading) * pricePerKwh;
}
