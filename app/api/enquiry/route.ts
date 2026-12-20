import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const FROM = 'Bala Hissar <bookings@mybalahissar.co.uk>';
const RESTAURANT_INBOX = process.env.EMAIL_USER!; // contact@mybalahissar.co.uk

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { fullName, phone, email, enquiryType, guests, preferredDate, message } = body;

        // 1. Validation
        if (!fullName || !phone || !email || !enquiryType) {
            return NextResponse.json(
                { error: 'Missing required fields: fullName, phone, email, and enquiryType are required.' },
                { status: 400 }
            );
        }

        // 2. Construct Email (internal notification)
        const mailOptions = {
            from: FROM,
            to: RESTAURANT_INBOX,
            replyTo: email,
            subject: `Website Enquiry: ${enquiryType}`,
            html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border: 1px solid #C5A059; border-radius: 20px; background-color: #0B1C2C; color: #F5F5F5;">
                    <h1 style="color: #C5A059; font-size: 24px; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 30px; text-align: center; border-bottom: 1px solid rgba(197,160,89,0.2); padding-bottom: 20px;">
                        New Website Enquiry
                    </h1>

                    <div style="margin-bottom: 25px;">
                        <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; font-weight: bold; margin-bottom: 5px;">Full Name</p>
                        <p style="font-size: 16px; margin: 0; color: #FFFFFF;">${fullName}</p>
                    </div>

                    <div style="margin-bottom: 25px;">
                        <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; font-weight: bold; margin-bottom: 5px;">Phone Number</p>
                        <p style="font-size: 16px; margin: 0; color: #FFFFFF;">${phone}</p>
                    </div>

                    <div style="margin-bottom: 25px;">
                        <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; font-weight: bold; margin-bottom: 5px;">Email Address</p>
                        <p style="font-size: 16px; margin: 0; color: #FFFFFF;">${email}</p>
                    </div>

                    <div style="margin-bottom: 25px;">
                        <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; font-weight: bold; margin-bottom: 5px;">Enquiry Type</p>
                        <p style="font-size: 16px; margin: 0; color: #FFFFFF;">${enquiryType}</p>
                    </div>

                    <div style="display: flex; gap: 40px; margin-bottom: 25px;">
                        <div style="flex: 1;">
                            <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; font-weight: bold; margin-bottom: 5px;">Expected Guests</p>
                            <p style="font-size: 16px; margin: 0; color: #FFFFFF;">${guests || 'Not specified'}</p>
                        </div>
                        <div style="flex: 1;">
                            <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; font-weight: bold; margin-bottom: 5px;">Preferred Date</p>
                            <p style="font-size: 16px; margin: 0; color: #FFFFFF;">${preferredDate || 'Not specified'}</p>
                        </div>
                    </div>

                    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid rgba(197,160,89,0.1);">
                        <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; font-weight: bold; margin-bottom: 10px;">Message / Additional Details</p>
                        <p style="font-size: 14px; line-height: 1.6; margin: 0; color: #accent; background-color: rgba(255,255,255,0.05); padding: 15px; border-radius: 10px;">
                            ${message || 'No additional details provided.'}
                        </p>
                    </div>

                    <div style="margin-top: 40px; text-align: center;">
                        <p style="font-size: 12px; color: #CFCFCF; opacity: 0.5;">
                            This enquiry was submitted via the contact form on mybalahissar.co.uk
                        </p>
                    </div>
                </div>
            `,
        };

        // 3. Customer Confirmation Email
        const customerMailOptions = {
            from: FROM,
            to: email,
            replyTo: RESTAURANT_INBOX,
            subject: 'Enquiry form details',
            html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border: 1px solid #C5A059; border-radius: 20px; background-color: #0B1C2C; color: #F5F5F5;">
                    <div style="text-align: center; margin-bottom: 30px;">
                         <h1 style="color: #C5A059; font-size: 24px; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px;">Bala Hissar</h1>
                         <p style="color: #accent; font-style: italic;">Heritage & Flavor</p>
                    </div>

                    <p style="font-size: 16px; line-height: 1.6; color: #FFFFFF;">Hi ${fullName},</p>
                    <p style="font-size: 16px; line-height: 1.6; color: #FFFFFF;">Thank you for reaching out to us. We have received your enquiry and a member of our team will be in touch with you shortly.</p>
                    
                    <h2 style="color: #C5A059; font-size: 18px; text-transform: uppercase; letter-spacing: 1px; margin-top: 30px; border-bottom: 1px solid rgba(197,160,89,0.1); padding-bottom: 10px;">Enquiry Summary</h2>

                    <div style="margin-top: 20px; display: grid; gap: 15px;">
                        <div>
                            <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; margin-bottom: 2px;">Type</p>
                            <p style="font-size: 14px; margin: 0; color: #FFFFFF;">${enquiryType}</p>
                        </div>
                        ${preferredDate ? `
                        <div>
                            <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; margin-bottom: 2px;">Preferred Date</p>
                            <p style="font-size: 14px; margin: 0; color: #FFFFFF;">${preferredDate}</p>
                        </div>` : ''}
                        ${guests ? `
                        <div>
                            <p style="text-transform: uppercase; font-size: 10px; letter-spacing: 2px; color: #C5A059; margin-bottom: 2px;">Expected Guests</p>
                            <p style="font-size: 14px; margin: 0; color: #FFFFFF;">${guests}</p>
                        </div>` : ''}
                    </div>

                    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(197,160,89,0.2); text-align: center;">
                        <p style="font-size: 16px; line-height: 1.6; color: #FFFFFF; font-weight: bold;">We look forward to serving you.</p>
                        <p style="font-size: 14px; line-height: 1.6; color: #C5A059; margin-top: 10px;">Bala Hissar Restaurant</p>
                    </div>
                </div>
            `,
        };

        // 4. Send both emails
        const resend = new Resend(process.env.RESEND_API_KEY);
        // Resend returns { data, error } instead of throwing, so check explicitly.
        const results = await Promise.all([
            resend.emails.send(mailOptions),
            resend.emails.send(customerMailOptions)
        ]);
        const failed = results.find(r => r.error);
        if (failed?.error) {
            throw new Error(`Resend error: ${failed.error.name} - ${failed.error.message}`);
        }

        return NextResponse.json({ message: 'Enquiry sent successfully' }, { status: 200 });

    } catch (error) {
        console.error('Email API Error:', error);
        return NextResponse.json(
            { error: 'Failed to send enquiry. Please try again later.' },
            { status: 500 }
        );
    }
}
