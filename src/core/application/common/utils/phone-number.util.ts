/**
 * Converts phone number from 62 prefix to 0 prefix and vice versa
 * @param phoneNumber - Phone number to convert
 * @returns Alternative phone number format
 *
 * @example
 * getAlternativePhoneFormat('6281234567890') // returns '081234567890'
 * getAlternativePhoneFormat('081234567890')  // returns '6281234567890'
 * getAlternativePhoneFormat(undefined)       // returns undefined
 */
export function getAlternativePhoneFormat(phoneNumber: string | undefined | null): string | undefined {
  if (!phoneNumber) {
    return undefined;
  }

  if (phoneNumber.startsWith('62')) {
    return '0' + phoneNumber.substring(2);
  }

  if (phoneNumber.startsWith('0')) {
    return '62' + phoneNumber.substring(1);
  }

  return phoneNumber;
}
