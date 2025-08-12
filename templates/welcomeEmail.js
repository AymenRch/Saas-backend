export const getWelcomeEmail = (name, appUrl) => `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
    body { font-family: Arial, sans-serif; background-color: #f4f4f4; margin:0; padding:0; }
    .container { background-color:#fff; max-width:600px; margin:30px auto; border-radius:8px; overflow:hidden; box-shadow:0 4px 10px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #4e73df, #1cc88a); color:white; padding:20px; text-align:center; }
    .content { padding:20px; color:#333; line-height:1.6; }
    .btn { display:inline-block; padding:12px 20px; margin-top:20px; background-color:#4e73df; color:white; text-decoration:none; border-radius:5px; font-weight:bold; }
    .footer { text-align:center; font-size:12px; color:#777; padding:15px; background-color:#f9f9f9; }
</style>
</head>
<body>
<div class="container">
    <div class="header"><h1>Welcome Aboard!</h1></div>
    <div class="content">
        <p>Hi <strong>${name || "there"}</strong>,</p>
        <p>We’re thrilled to have you join our community! Your account has been successfully created.</p>
        <a href="${appUrl}" class="btn">Get Started</a>
        <p>Cheers,<br>The Team</p>
    </div>
    <div class="footer">&copy; ${new Date().getFullYear()} Our Service</div>
</div>
</body>
</html>
`;
