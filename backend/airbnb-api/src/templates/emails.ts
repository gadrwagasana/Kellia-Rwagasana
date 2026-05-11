export function welcomeEmail(name: string) {
  return `<h1>Welcome, ${name}</h1><p>Your Airbnb API account is ready.</p>`;
}

export function bookingConfirmationEmail(listingTitle: string) {
  return `<h1>Booking confirmed</h1><p>Your booking for ${listingTitle} is confirmed.</p>`;
}

export function bookingCancellationEmail(listingTitle: string) {
  return `<h1>Booking cancelled</h1><p>Your booking for ${listingTitle} was cancelled.</p>`;
}

export function passwordResetEmail(url: string) {
  return `<h1>Reset your password</h1><p>Click <a href="${url}">here</a> to reset your password.</p>`;
}
