import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { defineSecret, defineString } from 'firebase-functions/params'
import nodemailer from 'nodemailer'

// Any provider works. Example: smtps://user%40gmail.com:app-password@smtp.gmail.com
export const SMTP_URL = defineSecret('SMTP_URL')
const MAIL_FROM = defineString('MAIL_FROM', { default: '', description: 'Sender, e.g. EventPulse <events@example.com>' })

// The emulators never send real email; messages are only stored in the `emails` collection.
const isLocal = () => process.env.FUNCTIONS_EMULATOR === 'true' || !!process.env.FIRESTORE_EMULATOR_HOST

let transport
function send(message) {
  if (!MAIL_FROM.value()) throw new Error('Set MAIL_FROM in functions/.env')
  transport ??= nodemailer.createTransport(SMTP_URL.value())
  return transport.sendMail({ from: MAIL_FROM.value(), ...message })
}

/**
 * Send an email at most once per `key`. Functions can run more than once for the same change, so the
 * key is reserved in `emails/{key}` first. If sending fails it is released, and the retry tries again.
 */
export async function sendOnce(key, to, { subject, html }, attachments = []) {
  const ref = getFirestore().doc(`emails/${key}`)
  try {
    await ref.create({ to, subject, status: 'sending', createdAt: FieldValue.serverTimestamp(), ...(isLocal() ? { html } : {}) })
  } catch (err) {
    if (err.code === 6) return false // ALREADY_EXISTS
    throw err
  }
  try {
    if (!isLocal()) await send({ to, subject, html, attachments })
  } catch (err) {
    await ref.delete()
    throw err
  }
  await ref.update({ status: isLocal() ? 'not sent (emulator)' : 'sent' })
  return true
}
