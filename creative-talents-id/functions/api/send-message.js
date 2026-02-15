export async function onRequestPost({ request, env }) {
    try {
        const { name, email, whatsapp, packageType, message } = await request.json();

        // 1. Validation
        if (!name || !email || !message) {
            return new Response(JSON.stringify({ success: false, error: "Name, Email, and Message are required." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return new Response(JSON.stringify({ success: false, error: "Invalid email format." }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        // 2. Anti-spam / Sanitization (Basic)
        // In a real app, you'd want more robust sanitization or a captcha.
        // Here we just ensure we treat inputs as strings.
        const cleanName = String(name).slice(0, 100);
        const cleanMessage = String(message).slice(0, 5000);

        // 3. Send Email (using Resend or generic SMTP API)
        // We assume the user has configured an EMAIL_API_KEY environment variable.
        // Example using Resend (https://resend.com/docs/api-reference/emails/send-email)

        if (!env.EMAIL_API_KEY) {
            // Fallback for demo purposes if no key is set, or return error
            console.warn("EMAIL_API_KEY is not set. Simulating success.");
            return new Response(JSON.stringify({ success: true, message: "Simulation: Email sent (No API Key)" }), {
                status: 200,
                headers: { "Content-Type": "application/json" }
            });
        }

        const emailResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${env.EMAIL_API_KEY}`
            },
            body: JSON.stringify({
                from: env.EMAIL_FROM || 'onboarding@resend.dev', // Default sender
                to: env.EMAIL_TO || 'admin@example.com', // Admin email
                subject: 'Booking Baru dari Website',
                html: `
          <h3>Booking Baru dari Website</h3>
          <p><strong>Nama:</strong> ${cleanName}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>WhatsApp:</strong> ${whatsapp || '-'}</p>
          <p><strong>Paket:</strong> ${packageType || '-'}</p>
          <p><strong>Pesan:</strong></p>
          <p>${cleanMessage.replace(/\n/g, '<br>')}</p>
        `
            })
        });

        if (emailResponse.ok) {
            return new Response(JSON.stringify({ success: true }), {
                status: 200,
                headers: { "Content-Type": "application/json" }
            });
        } else {
            const errorData = await emailResponse.text();
            console.error("Email send failed:", errorData);
            return new Response(JSON.stringify({ success: false, error: "Failed to send email." }), {
                status: 500,
                headers: { "Content-Type": "application/json" }
            });
        }

    } catch (err) {
        return new Response(JSON.stringify({ success: false, error: "Server error." }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
