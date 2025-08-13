import { Router } from "express";
import axios from "axios";

const router = Router();

// Dummy student database
let STUDENTS = [
  { admissionNumber: "ADM001", firstName: "John", lastName: "Doe" },
  { admissionNumber: "ADM002", firstName: "Jane", lastName: "Smith" }
];

// GET all students
router.get("/", (req, res) => {
  res.json(STUDENTS);
});

// Send student data to Email Generator API
router.post("/send-to-email-system", async (req, res) => {
  try {
    const students = req.body.students;
    const response = await axios.post("http://localhost:3000/email/generate", { students });
    res.json({ message: "Email generation request sent", result: response.data });
  } catch (err) {
    res.status(500).json({ error: "Failed to send to email system" });
  }
});

export default router;
