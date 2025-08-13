import express from 'express'; 
import nodemailer from 'nodemailer';
import { Sequelize, DataTypes } from 'sequelize'; 

const Email  = () => 
{
    const email = express.Router();
    let EMAIL_DATABASE = [];
    
    const sequelize = new Sequelize('Bonto', 'root', 'password', {
        host: 'localhost',
        dialect: 'mysql',                                            
    });

    const Emails = sequelize.define('Emails', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        firstName: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        lastName:{
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        admissionNumber: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        timestamp: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
        },
    }, 
    {
        timestamps: false, 
        tableName: "Emails"
    });

    sequelize.sync((res) => console.log("Database synced successfully", res));

    // Gmail SMTP transporter
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: "montelokavindu@gmail.com", // Gmail address
            pass: "vthg cpjm zhxi gxpm", // App password from Google
        }
    });

    email.post("/post", async(req, res) => 
    {
        try {
            const { firstName, lastName, email: userEmail, admissionNumber } = req.body;

            // Save to DB
            const inserts = await Emails.create({
                firstName: firstName,
                lastName: lastName,
                email: userEmail,
                admissionNumber: admissionNumber,
            });

            // Send email
            const mailOptions = {
                from: process.env.GMAIL_USER,
                to: userEmail,
                subject: "Welcome to Bonto System",
                html: `<p>Hello <b>${firstName}</b>,</p>
                       <p>Your admission number is: <b>${admissionNumber}</b></p>
                       <p>Thank you for registering.</p>`
            };

            await transporter.sendMail(mailOptions);

            res.status(200).json({ message: "Data saved & email sent", data: inserts });
        }
        catch(error) {
            console.error("Error syncing database:", error);
            res.status(500).send("Internal Server Error");
            return;
        }
    });
    email.get("/", async(req, res) => 
    {
        try {
            const emails = await Emails.findAll();
            res.status(200).json(emails);
        } catch (error) {
            console.error("Error fetching emails:", error);
            res.status(500).send("Internal Server Error");
        }    
    });
    email.patch("/:id", async(req, res) => 
    {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const emailToUpdate = await Emails.findByPk(id);
            if (!emailToUpdate) {
                return res.status(404).send("Email not found");
            }

            emailToUpdate.status = status;
            await emailToUpdate.save();

            res.status(200).json(emailToUpdate);
        } catch (error) {
            console.error("Error updating email:", error);
            res.status(500).send("Internal Server Error");
        }
    });
    email.post("/bulk", async(req, res) => 
    {
        try {
            const emails = req.body;

            // Validate input
            if (!Array.isArray(emails) || emails.length === 0) {
                return res.status(400).send("Invalid input");
            }

            // Save to DB
            const savedEmails = await Emails.bulkCreate(emails);

            // Send emails
            const mailPromises = savedEmails.map(email => {
                const mailOptions = {
                    from: process.env.GMAIL_USER,
                    to: email.email,
                    subject: "Welcome to Bonto System",
                    html: `<p>Hello <b>${email.username}</b>,</p>
                           <p>Your admission number is: <b>${email.admissionNumber}</b></p>
                           <p>Thank you for registering.</p>`
                };
                return transporter.sendMail(mailOptions);
            });

            await Promise.all(mailPromises);

            res.status(200).json({ message: "Bulk data saved & emails sent", data: savedEmails });
        } catch (error) {
            console.error("Error in bulk operation:", error);
            res.status(500).send("Internal Server Error");
        }
    });
    email.post("/sendall", async(req, res) => 
    {
        try {
            const { subject = "Important Notification", messages } = req.body;

            // Get all users from database
            const allUsers = await Emails.findAll();

            if (allUsers.length === 0) {
                return res.status(404).json({ message: "No users found in database" });
            }

            // Create email promises for all users
            const mailPromises = allUsers.map(user => {
                const mailOptions = {
                    from: "montelokavindu@gmail.com", // Using hardcoded since env might not work
                    to: user.email,
                    subject: subject,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                            <h2 style="color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px;">
                                ${subject}
                            </h2>
                            <p>Dear <strong>${user.firsName}</strong>,</p>
                            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 15px 0;">
                                ${messages || `
                                    <p>This is an important notification from the JKUAT Email System.</p>
                                    <p>Your registered admission number is: <strong>${user.admissionNumber}</strong></p>
                                    <p>Please make sure to keep this information safe.</p>
                                `}
                            </div>
                            <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
                            <p style="color: #666; font-size: 12px;">
                                This email was sent to all registered users.<br>
                                If you have any questions, please contact the administration.
                            </p>
                            <div style="text-align: center; margin-top: 20px;">
                                <p style="color: #4CAF50; font-weight: bold;">JKUAT Email System</p>
                            </div>
                        </div>
                    `
                };
                return transporter.sendMail(mailOptions);
            });

            // Send all emails simultaneously
            console.log(`Sending emails to ${allUsers.length} users...`);
            const results = await Promise.allSettled(mailPromises);

            // Count successful and failed emails
            const successful = results.filter(result => result.status === 'fulfilled').length;
            const failed = results.filter(result => result.status === 'rejected').length;

            // Log any failures
            results.forEach((result, index) => {
                if (result.status === 'rejected') {
                    console.error(`Failed to send email to ${allUsers[index].email}:`, result.reason);
                }
            });

            res.status(200).json({ 
                message: `Bulk email operation completed`,
                totalUsers: allUsers.length,
                successful: successful,
                failed: failed,
                details: {
                    subject: subject,
                    sentAt: new Date().toISOString()
                }
            });

        } catch (error) {
            console.error("Error sending bulk emails:", error);
            res.status(500).json({ 
                error: "Internal Server Error",
                message: "Failed to send bulk emails",
                details: error.messages 
            });
        }
    });
email.post("/generate", (req, res) => {
  const { students } = req.body;

  const generated = students.map(student => {
    const firstNameLower = student.firstName.trim().toLowerCase();
    const lastNameLower = student.lastName.trim().toLowerCase();
    const email = `${firstNameLower}.${lastNameLower}@jkuat.ac.ke`;

    return {
      admissionNumber: student.admissionNumber,
      firstName: student.firstName,
      lastName: student.lastName,
      email
    };
  });

  EMAIL_DATABASE.push(...generated);
  res.json({ message: "Emails generated successfully", data: generated });
});

// View generated emails
email.get("/list", (req, res) => {
  res.json(EMAIL_DATABASE);
}); 
email.post("/send-to-email-system", async (req, res) => {
  try {
    const students = req.body.students;
    const response = await axios.post("http://localhost:3000/email/generate", { students });

    // Send real-time WebSocket notification
    if (broadcast) {
      broadcast({
        subject: "Email Dispatched",
        message: `Email system triggered for ${students.length} students.`,
        timestamp: new Date().toISOString()
      });
    }

    res.json({ message: "Email generation request sent", result: response.data });
  } catch (err) {
    res.status(500).json({ error: "Failed to send to email system" });
  }
});

    return email; 
}

export default Email;
