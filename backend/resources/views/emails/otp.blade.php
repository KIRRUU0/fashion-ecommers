<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kode OTP Anda</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased;">
    
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f8fafc; padding: 40px 20px;">
        <tr>
            <td align="center">
                <!-- Main Container -->
                <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05);">
                    
                    <!-- Header -->
                    <tr>
                        <td align="center" style="background-color: #0f172a; padding: 40px 20px;">
                            <a href="#" style="font-size: 28px; font-weight: 900; color: #ffffff; text-decoration: none; letter-spacing: -1px; font-family: Arial, sans-serif;">
                                Fashion<span style="color: #3b82f6;">Lab</span>
                            </a>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td align="center" style="padding: 50px 40px;">
                            <h1 style="margin: 0 0 20px 0; font-size: 24px; font-weight: 800; color: #0f172a;">Verifikasi Akun Anda</h1>
                            
                            <p style="margin: 0 0 30px 0; font-size: 16px; line-height: 24px; color: #64748b; text-align: center;">
                                Halo, gunakan kode OTP berikut untuk mengatur ulang password akun FashionLab Anda. Kode ini berlaku selama <strong style="color: #0f172a;">10 menit</strong>.
                            </p>
                            
                            <!-- OTP Box -->
                            <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 30px;">
                                <tr>
                                    <td align="center">
                                        <div style="background-color: #f1f5f9; padding: 25px 40px; border-radius: 12px; display: inline-block; border: 2px dashed #cbd5e1;">
                                            <span style="font-size: 40px; font-weight: 900; color: #2563eb; letter-spacing: 8px; font-family: monospace;">
                                                {{ $otp }}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 0 0 30px 0; font-size: 14px; line-height: 22px; color: #64748b; text-align: center;">
                                Jika Anda tidak merasa melakukan permintaan ini, silakan abaikan email ini atau hubungi tim dukungan kami segera.
                            </p>

                            <!-- Divider -->
                            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;">

                            <!-- Warning -->
                            <p style="margin: 0; font-size: 12px; line-height: 18px; color: #94a3b8; text-align: center;">
                                Email ini dikirim secara otomatis oleh sistem keamanan FashionLab. Mohon jangan membalas pesan ini.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="background-color: #f8fafc; padding: 20px; border-top: 1px solid #f1f5f9;">
                            <p style="margin: 0; font-size: 13px; color: #94a3b8;">
                                &copy; {{ date('Y') }} FashionLab. All rights reserved.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>

</body>
</html>
