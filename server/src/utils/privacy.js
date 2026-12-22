/**
 * Masks a phone number while keeping optional country code and last 2 digits visible.
 * Example: "+919876543210" -> "+91 ••••••••10"
 */
export function maskPhoneNumber(phone) {
  if (!phone) return null;
  const trimmed = String(phone).trim();
  if (!trimmed) return null;

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length <= 4) {
    return '••••';
  }

  const lastTwo = digits.slice(-2);
  if (trimmed.startsWith('+') && digits.length > 10) {
    const ccLen = digits.length - 10;
    const countryCode = `+${digits.slice(0, ccLen)}`;
    return `${countryCode} ${'•'.repeat(Math.max(4, digits.length - ccLen - 2))}${lastTwo}`;
  }

  return `${'•'.repeat(Math.max(4, digits.length - 2))}${lastTwo}`;
}

/**
 * Formats a populated User document for Connection responses.
 * Phone number and email remain strictly masked/hidden until status === 'ACCEPTED'.
 */
export function formatConnectionParticipant(userDoc, revealContact = false) {
  if (!userDoc) return null;

  const base = {
    id: String(userDoc._id ?? userDoc.id),
    name: userDoc.name,
    verifiedBadge: Boolean(userDoc.verifiedBadge),
    avatarUrl: userDoc.avatarUrl || '',
    occupation: userDoc.occupation || '',
    city: userDoc.city || '',
    gender: userDoc.gender || 'PREFER_NOT_TO_SAY',
    bio: userDoc.bio || '',
    lifestyle: userDoc.lifestyle ?? null,
  };

  if (revealContact) {
    return {
      ...base,
      phone: userDoc.phone || null,
      phoneMasked: false,
      email: userDoc.email || null,
    };
  }

  return {
    ...base,
    phone: maskPhoneNumber(userDoc.phone),
    phoneMasked: true,
    email: null,
  };
}
