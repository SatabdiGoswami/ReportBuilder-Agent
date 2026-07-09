import { Resend } from "resend";

import { env, hasResendConfig } from "@/lib/config/env";

let resendClient: Resend | null = null;

function getResend(): Resend {
  if (!env.RESEND_API_KEY) throw new Error("Resend is not configured");
  if (!resendClient) resendClient = new Resend(env.RESEND_API_KEY);
  return resendClient;
}

type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

async function sendEmail(payload: EmailPayload): Promise<void> {
  if (!hasResendConfig()) {
    console.info("[email] Skipped (Resend not configured):", payload.subject);
    return;
  }
  await getResend().emails.send({
    from: env.RESEND_FROM_EMAIL!,
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
  });
}

function baseTemplate(title: string, body: string): string {
  return `<!DOCTYPE html><html><body style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px">
    <h1 style="color:#6366f1">${title}</h1>
    ${body}
    <p style="color:#888;font-size:12px;margin-top:32px">Report Builder Agent</p>
  </body></html>`;
}

export const emailService = {
  async sendWelcome(to: string, name: string) {
    await sendEmail({
      to,
      subject: "Welcome to Report Builder Agent",
      html: baseTemplate(
        `Welcome, ${name}!`,
        `<p>Your account is ready. Upload data and generate your first AI-powered report in minutes.</p>
         <p><a href="${env.NEXT_PUBLIC_APP_URL}/upload" style="color:#6366f1">Generate your first report →</a></p>`,
      ),
    });
  },

  async sendPasswordReset(to: string, resetUrl: string) {
    await sendEmail({
      to,
      subject: "Reset your password",
      html: baseTemplate(
        "Password Reset",
        `<p>Click the link below to reset your password. This link expires in 1 hour.</p>
         <p><a href="${resetUrl}" style="color:#6366f1">Reset password →</a></p>`,
      ),
    });
  },

  async sendSubscriptionConfirmation(to: string, plan: string) {
    await sendEmail({
      to,
      subject: `Subscription confirmed — ${plan}`,
      html: baseTemplate(
        "Subscription Confirmed",
        `<p>You're now on the <strong>${plan}</strong> plan. Thank you for subscribing!</p>
         <p><a href="${env.NEXT_PUBLIC_APP_URL}/billing" style="color:#6366f1">Manage billing →</a></p>`,
      ),
    });
  },

  async sendReportReady(to: string, title: string, reportUrl: string, frequency: string) {
    await sendEmail({
      to,
      subject: `Your ${frequency} report is ready`,
      html: baseTemplate(
        "Report Ready",
        `<p><strong>${title}</strong> has been generated.</p>
         <p><a href="${reportUrl}" style="color:#6366f1">View report →</a></p>`,
      ),
    });
  },

  async sendInvoice(to: string, amount: string, invoiceUrl: string) {
    await sendEmail({
      to,
      subject: "Your invoice is ready",
      html: baseTemplate(
        "Invoice",
        `<p>Amount due: <strong>${amount}</strong></p>
         <p><a href="${invoiceUrl}" style="color:#6366f1">View invoice →</a></p>`,
      ),
    });
  },

  async sendTeamInvitation(to: string, workspaceName: string, inviteUrl: string, role: string) {
    await sendEmail({
      to,
      subject: `You've been invited to ${workspaceName}`,
      html: baseTemplate(
        "Team Invitation",
        `<p>You've been invited to join <strong>${workspaceName}</strong> as <strong>${role}</strong>.</p>
         <p><a href="${inviteUrl}" style="color:#6366f1">Accept invitation →</a></p>`,
      ),
    });
  },
};
