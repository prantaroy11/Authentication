export const getOtpHtml = ({ email, otp }) => {
  const appName = process.env.APP_NAME || "Authentication App";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${appName} Verification Code</title>
</head>

<body style="margin:0;padding:0;background:#f6f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,'Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol',sans-serif;">

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f7fb;">
  <tr>
    <td align="center" style="padding:24px;">

      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;border:1px solid #e9ecf3;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="background:#111827;padding:18px 24px;text-align:center;">
            <span style="color:#ffffff;font-size:16px;font-weight:700;letter-spacing:0.3px;">
              ${appName}
            </span>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;color:#111;font-weight:700;">
              Verify your email – ${email}
            </h1>

            <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#444;">
              Use the verification code below to complete your sign-in.
            </p>

            <!-- OTP -->
            <div style="margin:20px 0;text-align:center;">
              <span style="display:inline-block;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:10px;padding:14px 18px;font-size:28px;letter-spacing:6px;font-weight:700;color:#111;">
                ${otp}
              </span>
            </div>

            <p style="margin:0 0 12px 0;font-size:14px;color:#555;">
              This code will expire in <strong>5 minutes</strong>.
            </p>

            <p style="margin:0;font-size:14px;color:#555;">
              If this wasn’t initiated by you, this email can be safely ignored.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="text-align:center;padding:16px 24px;color:#6b7280;font-size:12px;">
            © ${new Date().getFullYear()} ${appName}. All rights reserved.
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>`;
};



export const getVerifyEmailHtml = ({ email, token }) => {
  const appName = process.env.APP_NAME || "Authentication App";
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";

  const verifyUrl = `${baseUrl.replace(/\/+$/, "")}/token/${encodeURIComponent(
    token
  )}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>${appName} Verify Account</title>
</head>

<body style="margin:0;padding:0;background:#f6f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,'Apple Color Emoji','Segoe UI Emoji','Segoe UI Symbol',sans-serif;">

<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f7fb;">
  <tr>
    <td align="center" style="padding:24px;">

      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border-radius:12px;border:1px solid #e9ecf3;overflow:hidden;">

        <!-- Header -->
        <tr>
          <td style="background:#111827;padding:18px 24px;text-align:center;">
            <span style="color:#ffffff;font-size:16px;font-weight:700;letter-spacing:0.3px;">
              ${appName}
            </span>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;color:#111;font-weight:700;">
              Verify your account – ${email}
            </h1>

            <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#444;">
              Thanks for registering with ${appName}. Click the button below to verify your account.
            </p>

            <!-- Button -->
            <div style="margin:20px 0;text-align:center;">
              <a href="${verifyUrl}"
                 target="_blank"
                 rel="noopener"
                 style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600;font-size:14px;">
                Verify account
              </a>
            </div>

            <p style="margin:0 0 12px 0;font-size:14px;color:#555;">
              If the button doesn’t work, copy and paste this link into your browser:
            </p>

            <p style="margin:0 0 12px 0;font-size:14px;color:#111827;word-break:break-all;">
              <a href="${verifyUrl}" target="_blank" rel="noopener" style="color:#111827;">
                ${verifyUrl}
              </a>
            </p>

            <p style="margin:0;font-size:14px;color:#555;">
              If this wasn’t you, you can safely ignore this email.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="text-align:center;padding:16px 24px;color:#6b7280;font-size:12px;">
            © ${new Date().getFullYear()} ${appName}. All rights reserved.
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>`;
};
